/**
 * Analytics Utility
 *
 * Environment-aware analytics handling that:
 * - Mocks analytics in test environment
 * - Bypasses analytics in local development with console logging
 * - Uses real analytics only in production
 */

import { sendGtagCommand } from '../lib/tracking/client';
import {
  EMAIL_CONVERSION_LABEL as CONFIG_EMAIL_CONVERSION_LABEL,
  ENROLLMENT_CONVERSION_LABEL as CONFIG_ENROLLMENT_CONVERSION_LABEL,
  PHONE_CONVERSION_LABEL as CONFIG_PHONE_CONVERSION_LABEL,
  TOUR_LEAD_CONVERSION_LABEL as CONFIG_TOUR_LEAD_CONVERSION_LABEL,
} from '../lib/tracking/config';
import { buildPageViewParams } from './googleTag';

// ============================================================================
// ENVIRONMENT DETECTION
// ============================================================================

const isTestEnvironment = process.env.NODE_ENV === 'test';
const isDevelopmentEnvironment = process.env.NODE_ENV === 'development';
const isProductionEnvironment = process.env.NODE_ENV === 'production';

// ============================================================================
// ANALYTICS INTERFACE
// ============================================================================

interface IAnalyticsEvent {
  event: string;
  [key: string]: any;
}

interface IAnalyticsConfig {
  measurementId: string;
  analyticsMeasurementId: string;
  secondaryAnalyticsMeasurementId?: string;
  anonymizeIp?: boolean;
  debugMode?: boolean;
  pageViewTimeout?: number;
}

// ============================================================================
// MOCK ANALYTICS FOR TESTS
// ============================================================================

class MockAnalytics {
  private events: IAnalyticsEvent[] = [];
  private configs: any[] = [];
  private consentUpdates: any[] = [];

  trackEvent(eventName: string, parameters?: Record<string, any>) {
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
      ...buildPageViewParams(pageTitle, pageLocation),
    };
    this.events.push(event);
    console.log('[MOCK ANALYTICS] Page view tracked:', event);
  }

  config(measurementId: string, config?: any) {
    this.configs.push({ measurementId, config });
    console.log('[MOCK ANALYTICS] Config set:', { measurementId, config });
  }

  consent(command: string, defaults: any) {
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

// ============================================================================
// DEVELOPMENT ANALYTICS (CONSOLE LOGGING)
// ============================================================================

class DevelopmentAnalytics {
  trackEvent(eventName: string, parameters?: Record<string, any>) {
    console.log('[DEV ANALYTICS] Event would be tracked:', {
      event: eventName,
      ...parameters,
    });
  }

  trackPageView(pageTitle?: string, pageLocation?: string) {
    console.log('[DEV ANALYTICS] Page view would be tracked:', {
      event: 'page_view',
      ...buildPageViewParams(pageTitle, pageLocation),
    });
  }

  config(measurementId: string, config?: any) {
    console.log('[DEV ANALYTICS] Config would be set:', {
      measurementId,
      config,
    });
  }

  consent(command: string, defaults: any) {
    console.log('[DEV ANALYTICS] Consent would be updated:', {
      command,
      defaults,
    });
  }
}

// ============================================================================
// PRODUCTION ANALYTICS (REAL GTAG)
// ============================================================================

class ProductionAnalytics {
  /**
   * Push onto dataLayer. If the library has not replaced the stub yet,
   * the command waits there and flushes in order when gtag.js starts.
   */
  private send(...args: any[]) {
    sendGtagCommand(...args);
  }

  trackEvent(eventName: string, parameters?: Record<string, any>) {
    this.send('event', eventName, parameters);
  }

  trackPageView(pageTitle?: string, pageLocation?: string) {
    this.send('event', 'page_view', buildPageViewParams(pageTitle, pageLocation));
  }

  config(measurementId: string, config?: any) {
    this.send('config', measurementId, config);
  }

  consent(command: string, defaults: any) {
    this.send('consent', command, defaults);
  }
}

// ============================================================================
// ANALYTICS INSTANCE SELECTION
// ============================================================================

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
  // Fallback to development mode
  analyticsInstance = new DevelopmentAnalytics();
  console.log('[ANALYTICS] Unknown environment, using development analytics');
}

// ============================================================================
// PUBLIC API
// ============================================================================

/**
 * Track an analytics event
 */
export const trackEvent = (
  eventName: string,
  parameters?: Record<string, any>
) => {
  analyticsInstance.trackEvent(eventName, parameters);
};

/**
 * Track a page view
 */
export const trackPageView = (pageTitle?: string, pageLocation?: string) => {
  analyticsInstance.trackPageView(pageTitle, pageLocation);
};

/**
 * Configure analytics
 */
export const configAnalytics = (measurementId: string, config?: any) => {
  analyticsInstance.config(measurementId, config);
};

/**
 * Update consent settings
 */
export const updateConsent = (command: string, defaults: any) => {
  analyticsInstance.consent(command, defaults);
};

/**
 * Get mock analytics instance (for testing)
 */
export const getMockAnalytics = (): MockAnalytics | null => {
  if (isTestEnvironment && analyticsInstance instanceof MockAnalytics) {
    return analyticsInstance;
  }
  return null;
};

/**
 * Clear mock analytics data (for testing)
 */
export const clearMockAnalytics = () => {
  if (isTestEnvironment && analyticsInstance instanceof MockAnalytics) {
    analyticsInstance.clear();
  }
};

/**
 * Check if analytics are mocked
 */
export const isAnalyticsMocked = () => {
  return isTestEnvironment || isDevelopmentEnvironment;
};

/**
 * Get current environment
 */
export const getAnalyticsEnvironment = () => {
  return {
    isTest: isTestEnvironment,
    isDevelopment: isDevelopmentEnvironment,
    isProduction: isProductionEnvironment,
  };
};

// ============================================================================
// CONVERSION TRACKING HELPERS
// ============================================================================

export const EMAIL_CONVERSION_LABEL = CONFIG_EMAIL_CONVERSION_LABEL;
export const PHONE_CONVERSION_LABEL = CONFIG_PHONE_CONVERSION_LABEL;
export const ENROLLMENT_CONVERSION_LABEL = CONFIG_ENROLLMENT_CONVERSION_LABEL;
export const TOUR_LEAD_CONVERSION_LABEL = CONFIG_TOUR_LEAD_CONVERSION_LABEL;

const beaconTransport = (beacon?: boolean) =>
  beacon ? { transport_type: 'beacon' as const } : {};

/**
 * Email click. One GA4 contact event and one Ads conversion.
 * The address itself is never a parameter.
 */
export const trackEmailConversion = (ctaLocation?: string) => {
  trackEvent('contact_click', {
    method: 'email',
    ...(ctaLocation ? { cta_location: ctaLocation } : {}),
  });
  trackEvent('conversion', {
    send_to: EMAIL_CONVERSION_LABEL,
    value: 1.0,
    currency: 'USD',
  });
};

/**
 * Phone click. One GA4 contact event and one Ads conversion.
 * The number itself is never a parameter.
 */
export const trackPhoneConversion = (ctaLocation?: string) => {
  trackEvent('contact_click', {
    method: 'phone',
    ...(ctaLocation ? { cta_location: ctaLocation } : {}),
  });
  trackEvent('conversion', {
    send_to: PHONE_CONVERSION_LABEL,
  });
};

/**
 * Enrollment Ads conversion. Prefer trackEnrollmentSelect for live clicks.
 */
export const trackEnrollmentConversion = (
  conversionId?: string,
  beacon?: boolean
) => {
  trackEvent('conversion', {
    send_to: conversionId || ENROLLMENT_CONVERSION_LABEL,
    ...beaconTransport(beacon),
  });
};

/**
 * Enrollment click. Intent only: the Google Form does not report completion.
 * Same-tab navigations pass beacon so the hit survives unload.
 */
export const trackEnrollmentSelect = (
  itemId: string,
  ctaLocation: string,
  options?: { conversionId?: string; beacon?: boolean }
) => {
  trackEvent('select_content', {
    content_type: 'enrollment',
    item_id: itemId,
    cta_location: ctaLocation,
    ...beaconTransport(options?.beacon),
  });
  trackEnrollmentConversion(options?.conversionId, options?.beacon);
};

/**
 * Successful tour request. Fire only after the request is accepted and the
 * confirmation view is shown. A visit to /tour is not a conversion.
 */
export const trackTourLeadConversion = () => {
  trackEvent('conversion', {
    send_to: TOUR_LEAD_CONVERSION_LABEL,
  });
};

/** In-site Book a Tour click. Not a lead. */
export const trackBookTour = (ctaLocation: string) => {
  trackEvent('select_content', {
    content_type: 'cta',
    cta_name: 'book_tour',
    cta_location: ctaLocation,
    destination: '/tour',
  });
};

/** First focus on a form. Not a key event. Callers fire this once per view. */
export const trackFormStart = (formName: string) => {
  trackEvent('form_start', { form_name: formName });
};

// ============================================================================
// WEB VITALS TRACKING
// ============================================================================

/**
 * Track Web Vitals
 */
export const trackWebVitals = (name: string, value: number) => {
  trackEvent('web_vitals', {
    event_category: 'Web Vitals',
    event_label: name,
    value: Math.round(name === 'CLS' ? value * 1000 : value),
    non_interaction: true,
  });
};

// ============================================================================
// EXPORT TYPES
// ============================================================================

export type { IAnalyticsEvent, IAnalyticsConfig };
export { MockAnalytics, DevelopmentAnalytics, ProductionAnalytics };
