/**
 * Central Google tracking configuration.
 *
 * Destination IDs, tag installations, and conversion labels live here.
 * The production HTML bootstrap in public/index.html must stay aligned
 * with these values, because that script queues the landing hit before
 * React hydrates.
 *
 * G-PY0XJZNFX5 is the live GA4 property and the loader for the shared
 * GA4 / primary Ads tag. AW-16665018583 is the primary Google Ads
 * account that owns the current conversion labels. AW-17350740316 is a
 * second Google tag with its own gtag.js download. G-EW5S4BY15P stays
 * unused. Do not add a Google Tag Manager container unless the rest of
 * this file is updated with it.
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

export interface IGoogleTagDestination {
  id: string;
  sendPageView: boolean;
  anonymizeIp?: boolean;
}

export interface IGoogleTagInstallation {
  /** ID used in https://www.googletagmanager.com/gtag/js?id=... */
  loaderId: string;
  /** gtag('config') targets owned by this tag. */
  destinations: readonly IGoogleTagDestination[];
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
 * Live Google tag installations. This list is the source of truth for
 * which gtag.js files download. Add another object here to install a
 * second tag without creating a second dataLayer or gtag function.
 */
export const GOOGLE_TAG_INSTALLATIONS: readonly IGoogleTagInstallation[] = [
  {
    loaderId: PRIMARY_GA4_MEASUREMENT_ID,
    destinations: [
      {
        id: PRIMARY_GA4_MEASUREMENT_ID,
        sendPageView: false,
        anonymizeIp: true,
      },
      {
        id: PRIMARY_GOOGLE_ADS_ID,
        sendPageView: false,
      },
    ],
  },
  {
    loaderId: ADDITIONAL_GOOGLE_ADS_ID,
    destinations: [
      {
        id: ADDITIONAL_GOOGLE_ADS_ID,
        sendPageView: false,
      },
    ],
  },
];

function liveDestinations(): IGoogleTagDestination[] {
  const seen = new Set<string>();
  const destinations: IGoogleTagDestination[] = [];
  GOOGLE_TAG_INSTALLATIONS.forEach(installation => {
    installation.destinations.forEach(destination => {
      if (seen.has(destination.id)) {
        return;
      }
      seen.add(destination.id);
      destinations.push(destination);
    });
  });
  return destinations;
}

/**
 * Live GA4 destinations, derived from the installation list.
 * The unused ID above must stay out of this list.
 */
export const GOOGLE_ANALYTICS_DESTINATIONS: readonly IGoogleAnalyticsDestination[] =
  liveDestinations()
    .filter(destination => destination.id.startsWith('G-'))
    .map(destination => ({
      id: destination.id,
      sendPageView: destination.sendPageView,
      anonymizeIp: destination.anonymizeIp ?? true,
    }));

/**
 * Live Google Ads destinations, derived from the installation list.
 * An Ads account may share a loader with GA4 or own a separate tag.
 */
export const GOOGLE_ADS_DESTINATIONS: readonly IGoogleAdsDestination[] =
  liveDestinations()
    .filter(destination => destination.id.startsWith('AW-'))
    .map(destination => ({
      id: destination.id,
      sendPageView: destination.sendPageView,
    }));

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
  tourLead: {
    name: 'tourLead',
    sendTo: 'AW-17350740316/DL7BCNCnuNkdENySvdFA',
  },
} as const satisfies Record<string, IConversionAction>;

export type ConversionActionName = keyof typeof CONVERSION_ACTIONS;

export const EMAIL_CONVERSION_LABEL = CONVERSION_ACTIONS.email.sendTo;
export const PHONE_CONVERSION_LABEL = CONVERSION_ACTIONS.phone.sendTo;
export const ENROLLMENT_CONVERSION_LABEL = CONVERSION_ACTIONS.enrollment.sendTo;
export const TOUR_LEAD_CONVERSION_LABEL = CONVERSION_ACTIONS.tourLead.sendTo;

export function googleTagLoaderIds(): readonly string[] {
  return GOOGLE_TAG_INSTALLATIONS.map(installation => installation.loaderId);
}

export function googleTagLoaderId(): string {
  return googleTagLoaderIds()[0] || PRIMARY_GA4_MEASUREMENT_ID;
}

export function googleTagScriptUrl(
  loaderId: string = googleTagLoaderId()
): string {
  return `https://www.googletagmanager.com/gtag/js?id=${loaderId}`;
}

export function googleTagScriptElementId(loaderId: string): string {
  return `msv-google-tag-${loaderId}`;
}

export function googleTagDestinations(): readonly IGoogleTagDestination[] {
  return liveDestinations();
}

export function googleTagManagerOwnsGoogleTag(): boolean {
  return GOOGLE_TAG_MANAGER_CONTAINERS.some(container => container.ownsGoogleTag);
}

export function isLiveGoogleTagId(id: string): boolean {
  return GOOGLE_TAG_INSTALLATIONS.some(
    installation =>
      installation.loaderId === id ||
      installation.destinations.some(destination => destination.id === id)
  );
}
