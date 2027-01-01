/**
 * Reusable tracking API for the React application.
 *
 * Event helpers go through the environment-aware dispatcher so tests
 * mock them, development logs them, and production queues them. Ads
 * conversions still use the configured labels in config.ts.
 */

import {
  CONVERSION_ACTIONS,
  type ConversionActionName,
  type IConversionAction,
} from './config';
import {
  dispatchEvent,
  dispatchPageView,
  trackTypedEvent,
} from './dispatch';
import { isAnalyticsHost, scheduleSharedGoogleTag } from './googleTag';
import { shouldSkipOnce } from './once';
import type { AnalyticsEventName, IAnalyticsEventMap } from './schema';

export interface ITrackConversionOptions {
  sendTo?: string;
  value?: number;
  currency?: string;
  beacon?: boolean;
  /**
   * When set, the same key is sent only once for this page lifetime.
   * Click helpers omit this so a second click still records a conversion.
   */
  onceKey?: string;
}

export { resetTrackingOnceKeysForTests } from './once';
export { trackTypedEvent } from './dispatch';
export type { ITrackTypedEventOptions } from './dispatch';

function beaconTransport(beacon?: boolean): { transport_type?: 'beacon' } {
  return beacon ? { transport_type: 'beacon' } : {};
}

export function initializeGoogleTracking(): boolean {
  try {
    if (typeof window === 'undefined') {
      return false;
    }
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.NODE_ENV === 'development'
    ) {
      return false;
    }
    if (!isAnalyticsHost(window.location.hostname)) {
      return false;
    }
    scheduleSharedGoogleTag();
    return true;
  } catch {
    return false;
  }
}

export function trackPageView(
  pageTitle?: string,
  pageLocation?: string
): boolean {
  return dispatchPageView(pageTitle, pageLocation);
}

export function trackCustomEvent<K extends AnalyticsEventName>(
  eventName: K,
  parameters: IAnalyticsEventMap[K]
): boolean {
  return trackTypedEvent(eventName, parameters);
}

export function sendEventToDestinations(
  eventName: string,
  destinations: readonly string[],
  parameters?: Record<string, unknown>
): boolean {
  if (!eventName || destinations.length === 0) {
    return false;
  }
  return destinations.every(destination =>
    dispatchEvent(eventName, {
      ...parameters,
      send_to: destination,
    })
  );
}

function conversionAction(
  action: ConversionActionName | IConversionAction | string
): IConversionAction | null {
  if (typeof action === 'string') {
    if (action in CONVERSION_ACTIONS) {
      return CONVERSION_ACTIONS[action as ConversionActionName];
    }
    if (action.includes('/')) {
      return { name: action, sendTo: action };
    }
    return null;
  }
  return action;
}

export function trackConversion(
  action: ConversionActionName | IConversionAction | string,
  options: ITrackConversionOptions = {}
): boolean {
  const resolved = conversionAction(action);
  const sendTo = options.sendTo || resolved?.sendTo;
  if (!sendTo) {
    return false;
  }
  if (shouldSkipOnce(options.onceKey)) {
    return false;
  }

  const payload: Record<string, unknown> = {
    send_to: sendTo,
    ...beaconTransport(options.beacon),
  };
  const value = options.value ?? resolved?.value;
  const currency = options.currency ?? resolved?.currency;
  if (typeof value === 'number') {
    payload.value = value;
  }
  if (currency) {
    payload.currency = currency;
  }
  return dispatchEvent('conversion', payload);
}
