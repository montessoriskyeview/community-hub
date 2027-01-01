/**
 * Analytics Utility
 *
 * Compatibility facade over src/lib/tracking. Environment routing,
 * PII sanitization, once-keys, and the typed event catalog live there.
 * Feature helpers below keep the existing call-site API.
 */

import {
  EMAIL_CONVERSION_LABEL as CONFIG_EMAIL_CONVERSION_LABEL,
  ENROLLMENT_CONVERSION_LABEL as CONFIG_ENROLLMENT_CONVERSION_LABEL,
  PHONE_CONVERSION_LABEL as CONFIG_PHONE_CONVERSION_LABEL,
  TOUR_LEAD_CONVERSION_LABEL as CONFIG_TOUR_LEAD_CONVERSION_LABEL,
} from '../lib/tracking/config';
import {
  ANALYTICS_EVENTS,
  type CtaLocation,
  type IContactClickParams,
  type TourAnalyticsFieldName,
} from '../lib/tracking/schema';
import {
  trackTypedEvent,
  type ITrackTypedEventOptions,
} from '../lib/tracking/dispatch';

export {
  DevelopmentAnalytics,
  MockAnalytics,
  ProductionAnalytics,
  clearMockAnalytics,
  configAnalytics,
  dispatchEvent,
  dispatchPageView,
  getAnalyticsEnvironment,
  getMockAnalytics,
  isAnalyticsMocked,
  trackEvent,
  trackPageView,
  trackTypedEvent,
  updateConsent,
} from '../lib/tracking/dispatch';
export type {
  IAnalyticsConfig,
  IAnalyticsEvent,
  ITrackTypedEventOptions,
} from '../lib/tracking/dispatch';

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
export const trackEmailConversion = (ctaLocation?: CtaLocation) => {
  const params: IContactClickParams = { method: 'email' };
  if (ctaLocation) {
    params.cta_location = ctaLocation;
  }
  trackTypedEvent(ANALYTICS_EVENTS.contactClick, params);
  trackTypedEvent(ANALYTICS_EVENTS.conversion, {
    send_to: EMAIL_CONVERSION_LABEL,
    value: 1.0,
    currency: 'USD',
  });
};

/**
 * Phone click. One GA4 contact event and one Ads conversion.
 * The number itself is never a parameter.
 */
export const trackPhoneConversion = (ctaLocation?: CtaLocation) => {
  const params: IContactClickParams = { method: 'phone' };
  if (ctaLocation) {
    params.cta_location = ctaLocation;
  }
  trackTypedEvent(ANALYTICS_EVENTS.contactClick, params);
  trackTypedEvent(ANALYTICS_EVENTS.conversion, {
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
  trackTypedEvent(ANALYTICS_EVENTS.conversion, {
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
  ctaLocation: CtaLocation,
  options?: { conversionId?: string; beacon?: boolean }
) => {
  trackTypedEvent(ANALYTICS_EVENTS.selectContent, {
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
  trackTypedEvent(ANALYTICS_EVENTS.conversion, {
    send_to: TOUR_LEAD_CONVERSION_LABEL,
  });
};

/** In-site Book a Tour click. Not a lead. */
export const trackBookTour = (ctaLocation: CtaLocation) => {
  trackTypedEvent(ANALYTICS_EVENTS.selectContent, {
    content_type: 'cta',
    cta_name: 'book_tour',
    cta_location: ctaLocation,
    destination: '/tour',
  });
};

/**
 * Requested funnel name for a Book a Tour click.
 * Sends the live `select_content` hit so historical reports stay intact.
 */
export const trackTourCtaClick = trackBookTour;

/**
 * First focus on a form. Not a key event.
 * The once-key keeps React re-renders and a second focus from sending
 * another `form_start` for the same form on this page lifetime.
 */
export const trackFormStart = (
  formName: string,
  options?: ITrackTypedEventOptions
) => {
  trackTypedEvent(
    ANALYTICS_EVENTS.formStart,
    { form_name: formName },
    { onceKey: options?.onceKey ?? `form_start:${formName}` }
  );
};

/** Requested funnel name for the first tour-form interaction. */
export const trackTourFormStart = () => {
  trackFormStart('tour');
};

/**
 * A tour field was left. Sends the field name and whether it had content.
 * The typed value is never included.
 */
export const trackTourFormField = (
  fieldName: TourAnalyticsFieldName,
  filled: boolean
) => {
  trackTypedEvent(ANALYTICS_EVENTS.formField, {
    form_name: 'tour',
    field_name: fieldName,
    filled,
  });
};

/** Requested funnel name for a phone click. Same hit as `trackPhoneConversion`. */
export const trackPhoneClick = trackPhoneConversion;

/** Requested funnel name for an email click. Same hit as `trackEmailConversion`. */
export const trackEmailClick = trackEmailConversion;

// ============================================================================
// WEB VITALS TRACKING
// ============================================================================

/**
 * Track Web Vitals
 */
export const trackWebVitals = (name: string, value: number) => {
  trackTypedEvent(ANALYTICS_EVENTS.webVitals, {
    event_category: 'Web Vitals',
    event_label: name,
    value: Math.round(name === 'CLS' ? value * 1000 : value),
    non_interaction: true,
  });
};
