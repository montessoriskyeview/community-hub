/**
 * Environment-aware analytics dispatch.
 *
 * Tests record events, development logs them, and production queues them
 * on the Google tag. Every public event helper in this app should go
 * through this module so PII sanitization, once-keys, and missing-tag
 * handling stay in one place.
 */

import { sendGtagCommand } from './client';
import { resetTrackingOnceKeysForTests, shouldSkipOnce } from './once';
import { sanitizeEventParams } from './sanitize';
import {
  type AnalyticsEventName,
  type IAnalyticsEventMap,
} from './schema';
import { buildPageViewParams } from './googleTag';

const isTestEnvironment = process.env.NODE_ENV === 'test';
const isDevelopmentEnvironment = process.env.NODE_ENV === 'development';
const isProductionEnvironment = process.env.NODE_ENV === 'production';

export interface IAnalyticsEvent {
  event: string;
  [key: string]: unknown;
}

export interface IAnalyticsConfig {
  measurementId: string;
  analyticsMeasurementId: string;
  secondaryAnalyticsMeasurementId?: string;
  anonymizeIp?: boolean;
  debugMode?: boolean;
  pageViewTimeout?: number;
}

export interface ITrackTypedEventOptions {
  /**
   * When set, the same key is sent only once for this page lifetime.
   * Use this for form_start and confirmation views. Click events omit it
   * so a second click still records.
   */
  onceKey?: string;
}

class MockAnalytics {
  private events: IAnalyticsEvent[] = [];
  private configs: unknown[] = [];
  private consentUpdates: unknown[] = [];

  trackEvent(eventName: string, parameters?: Record<string, unknown>) {
    const event: IAnalyticsEvent = {
      event: eventName,
      ...parameters,
    };
    this.events.push(event);
    console.log('[MOCK ANALYTICS] Event tracked:', event);
  }

  trackPageView(pageTitle?: string, pageLocation?: string) {
    const event: IAnalyticsEvent = {
      event: 'page_view',
      ...sanitizeEventParams(
        buildPageViewParams(pageTitle, pageLocation) as unknown as Record<
          string,
          unknown
        >
      ),
    };
    this.events.push(event);
    console.log('[MOCK ANALYTICS] Page view tracked:', event);
  }

  config(measurementId: string, config?: unknown) {
    this.configs.push({ measurementId, config });
    console.log('[MOCK ANALYTICS] Config set:', { measurementId, config });
  }

  consent(command: string, defaults: unknown) {
    this.consentUpdates.push({ command, defaults });
    console.log('[MOCK ANALYTICS] Consent updated:', { command, defaults });
  }

  getEvents() {
    return [...this.events];
  }

  getConfigs() {
    return [...this.configs];
  }

  getConsentUpdates() {
    return [...this.consentUpdates];
  }

  clear() {
    this.events = [];
    this.configs = [];
    this.consentUpdates = [];
  }
}

class DevelopmentAnalytics {
  trackEvent(eventName: string, parameters?: Record<string, unknown>) {
    console.log('[DEV ANALYTICS] Event would be tracked:', {
      event: eventName,
      ...parameters,
    });
  }

  trackPageView(pageTitle?: string, pageLocation?: string) {
    console.log('[DEV ANALYTICS] Page view would be tracked:', {
      event: 'page_view',
      ...sanitizeEventParams(
        buildPageViewParams(pageTitle, pageLocation) as unknown as Record<
          string,
          unknown
        >
      ),
    });
  }

  config(measurementId: string, config?: unknown) {
    console.log('[DEV ANALYTICS] Config would be set:', {
      measurementId,
      config,
    });
  }

  consent(command: string, defaults: unknown) {
    console.log('[DEV ANALYTICS] Consent would be updated:', {
      command,
      defaults,
    });
  }
}

class ProductionAnalytics {
  /**
   * Push onto dataLayer. If the library has not replaced the stub yet,
   * the command waits there and flushes in order when gtag.js starts.
   * A blocked or missing tag never throws.
   */
  private send(...args: unknown[]): boolean {
    return sendGtagCommand(...args);
  }

  trackEvent(eventName: string, parameters?: Record<string, unknown>) {
    this.send('event', eventName, parameters);
  }

  trackPageView(pageTitle?: string, pageLocation?: string) {
    this.send(
      'event',
      'page_view',
      sanitizeEventParams(
        buildPageViewParams(pageTitle, pageLocation) as unknown as Record<
          string,
          unknown
        >
      )
    );
  }

  config(measurementId: string, config?: unknown) {
    this.send('config', measurementId, config);
  }

  consent(command: string, defaults: unknown) {
    this.send('consent', command, defaults);
  }
}

let analyticsInstance:
  | MockAnalytics
  | DevelopmentAnalytics
  | ProductionAnalytics;

if (isTestEnvironment) {
  analyticsInstance = new MockAnalytics();
  console.log('[ANALYTICS] Using mock analytics for test environment');
} else if (isDevelopmentEnvironment) {
  analyticsInstance = new DevelopmentAnalytics();
  console.log('[ANALYTICS] Using development analytics (console logging)');
} else if (isProductionEnvironment) {
  analyticsInstance = new ProductionAnalytics();
  console.log('[ANALYTICS] Using production analytics (real gtag)');
} else {
  analyticsInstance = new DevelopmentAnalytics();
  console.log('[ANALYTICS] Unknown environment, using development analytics');
}

/**
 * Queue a GA4 event. Empty names are ignored. Parameters are sanitized
 * before they reach the environment sink. Failures never throw.
 */
export function dispatchEvent(
  eventName: string,
  parameters?: Record<string, unknown>,
  options: ITrackTypedEventOptions = {}
): boolean {
  try {
    if (!eventName) {
      return false;
    }
    if (shouldSkipOnce(options.onceKey)) {
      return false;
    }
    analyticsInstance.trackEvent(eventName, sanitizeEventParams(parameters));
    return true;
  } catch {
    return false;
  }
}

export function dispatchPageView(
  pageTitle?: string,
  pageLocation?: string
): boolean {
  try {
    analyticsInstance.trackPageView(pageTitle, pageLocation);
    return true;
  } catch {
    return false;
  }
}

/**
 * Strongly-typed event dispatch. The event name must be cataloged in
 * schema.ts, and `params` is checked against that event's shape.
 */
export function trackTypedEvent<K extends AnalyticsEventName>(
  event: K,
  params: IAnalyticsEventMap[K],
  options?: ITrackTypedEventOptions
): boolean {
  return dispatchEvent(
    event,
    params as unknown as Record<string, unknown>,
    options
  );
}

export const trackEvent = (
  eventName: string,
  parameters?: Record<string, unknown>
) => {
  dispatchEvent(eventName, parameters);
};

export const trackPageView = (pageTitle?: string, pageLocation?: string) => {
  dispatchPageView(pageTitle, pageLocation);
};

export const configAnalytics = (measurementId: string, config?: unknown) => {
  analyticsInstance.config(measurementId, config);
};

export const updateConsent = (command: string, defaults: unknown) => {
  analyticsInstance.consent(command, defaults);
};

export const getMockAnalytics = (): MockAnalytics | null => {
  if (isTestEnvironment && analyticsInstance instanceof MockAnalytics) {
    return analyticsInstance;
  }
  return null;
};

export const clearMockAnalytics = () => {
  if (isTestEnvironment && analyticsInstance instanceof MockAnalytics) {
    analyticsInstance.clear();
  }
  resetTrackingOnceKeysForTests();
};

export const isAnalyticsMocked = () => {
  return isTestEnvironment || isDevelopmentEnvironment;
};

export const getAnalyticsEnvironment = () => {
  return {
    isTest: isTestEnvironment,
    isDevelopment: isDevelopmentEnvironment,
    isProduction: isProductionEnvironment,
  };
};

export { MockAnalytics, DevelopmentAnalytics, ProductionAnalytics };
export { resetTrackingOnceKeysForTests } from './once';
