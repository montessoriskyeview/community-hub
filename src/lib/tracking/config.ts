/**
 * Central Google tracking configuration.
 *
 * Destination IDs and conversion labels live here. The production HTML
 * bootstrap in public/index.html must stay aligned with these values,
 * because that script queues the landing hit before React hydrates.
 *
 * G-PY0XJZNFX5 is the live GA4 property. AW-16665018583 is the primary
 * Google Ads account that owns the current conversion labels.
 * AW-17350740316 is an additional Ads destination on the same tag.
 * G-EW5S4BY15P stays unused. Do not add a Google Tag Manager container
 * unless the rest of this file is updated with it.
 */

export const PRIMARY_GA4_MEASUREMENT_ID = 'G-PY0XJZNFX5';
export const PRIMARY_GOOGLE_ADS_ID = 'AW-16665018583';
export const ADDITIONAL_GOOGLE_ADS_ID = 'AW-17350740316';

/** Recorded so it is not added by accident. It is not a live destination. */
export const UNUSED_GA4_MEASUREMENT_ID = 'G-EW5S4BY15P';

export const ANALYTICS_HOSTS = [
  'montessoriskyeview.com',
  'www.montessoriskyeview.com',
] as const;

export const GOOGLE_TAG_CONSENT_DEFAULT = {
  analytics_storage: 'granted',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
} as const;

export const CONSENT_STORAGE_KEY = 'consent_state';

export interface IGoogleAnalyticsDestination {
  id: string;
  sendPageView: boolean;
  anonymizeIp: boolean;
}

export interface IGoogleAdsDestination {
  id: string;
  sendPageView: boolean;
}

export interface IGoogleTagManagerContainer {
  containerId: string;
  /**
   * When true, GTM is the Google tag owner. The site then skips the
   * gtag.js download so destinations are not initialized twice.
   */
  ownsGoogleTag?: boolean;
}

export interface IConversionAction {
  name: string;
  sendTo: string;
  value?: number;
  currency?: string;
}

/**
 * Live GA4 destinations. Add another object here to send hits to a
 * second property. The unused ID above must stay out of this list.
 */
export const GOOGLE_ANALYTICS_DESTINATIONS: readonly IGoogleAnalyticsDestination[] =
  [
    {
      id: PRIMARY_GA4_MEASUREMENT_ID,
      sendPageView: false,
      anonymizeIp: true,
    },
  ];

/**
 * Live Google Ads destinations. Each account is a second gtag config,
 * not a second gtag.js download.
 */
export const GOOGLE_ADS_DESTINATIONS: readonly IGoogleAdsDestination[] = [
  {
    id: PRIMARY_GOOGLE_ADS_ID,
    sendPageView: false,
  },
  {
    id: ADDITIONAL_GOOGLE_ADS_ID,
    sendPageView: false,
  },
];

/**
 * Tag Manager containers. Empty on purpose: this site loads gtag.js
 * directly. Add a container only with a real container ID, and set
 * ownsGoogleTag when GTM will configure GA4 and Ads.
 */
export const GOOGLE_TAG_MANAGER_CONTAINERS: readonly IGoogleTagManagerContainer[] =
  [];

export const CONVERSION_ACTIONS = {
  email: {
    name: 'email',
    sendTo: 'AW-16665018583/Z8tpCOHniPQaENeBwIo-',
    value: 1.0,
    currency: 'USD',
  },
  phone: {
    name: 'phone',
    sendTo: 'AW-16665018583/mY27CN7niPQaENeBwIo-',
  },
  enrollment: {
    name: 'enrollment',
    sendTo: 'AW-16665018583/vFD0CPHVzcgZENeBwIo-',
  },
} as const satisfies Record<string, IConversionAction>;

export type ConversionActionName = keyof typeof CONVERSION_ACTIONS;

export const EMAIL_CONVERSION_LABEL = CONVERSION_ACTIONS.email.sendTo;
export const PHONE_CONVERSION_LABEL = CONVERSION_ACTIONS.phone.sendTo;
export const ENROLLMENT_CONVERSION_LABEL = CONVERSION_ACTIONS.enrollment.sendTo;

export function googleTagLoaderId(): string {
  return GOOGLE_ANALYTICS_DESTINATIONS[0]?.id || PRIMARY_GA4_MEASUREMENT_ID;
}

export function googleTagScriptUrl(
  measurementId: string = googleTagLoaderId()
): string {
  return `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
}

export function googleTagManagerOwnsGoogleTag(): boolean {
  return GOOGLE_TAG_MANAGER_CONTAINERS.some(container => container.ownsGoogleTag);
}
