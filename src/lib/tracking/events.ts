/**
 * Reusable tracking API for the React application.
 *
 * Existing click helpers in src/utils/analytics.ts remain the
 * environment-aware path used by components. These functions are the
 * production transport those helpers share with new call sites.
 */

import { sendGtagCommand } from './client';
import {
  CONVERSION_ACTIONS,
  type ConversionActionName,
  type IConversionAction,
} from './config';
import {
  buildPageViewParams,
  isAnalyticsHost,
  scheduleSharedGoogleTag,
} from './googleTag';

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

const sentOnceKeys = new Set<string>();

export function resetTrackingOnceKeysForTests(): void {
  sentOnceKeys.clear();
}

function beaconTransport(beacon?: boolean): { transport_type?: 'beacon' } {
  return beacon ? { transport_type: 'beacon' } : {};
}

function shouldSkipOnce(onceKey?: string): boolean {
  if (!onceKey) {
    return false;
  }
  if (sentOnceKeys.has(onceKey)) {
    return true;
  }
  sentOnceKeys.add(onceKey);
  return false;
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
  return sendGtagCommand(
    'event',
    'page_view',
    buildPageViewParams(pageTitle, pageLocation)
  );
}

export function trackCustomEvent(
  eventName: string,
  parameters?: Record<string, unknown>
): boolean {
  if (!eventName) {
    return false;
  }
  return sendGtagCommand('event', eventName, parameters);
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
    sendGtagCommand('event', eventName, {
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
  return sendGtagCommand('event', 'conversion', payload);
}
