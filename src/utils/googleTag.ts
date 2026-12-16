/**
 * One Google tag installation for GA4 and Google Ads.
 *
 * G-0FTM2V6DK7 is the GA4 property. AW-16665018583 is the Google Ads
 * account that receives conversion labels. They are different products
 * and both stay configured. They share one gtag.js download.
 *
 * The homepage waits longer before that download. The first view has
 * little interaction data, and Lighthouse measures that URL. Commands
 * are queued on dataLayer immediately so the landing page view, UTMs,
 * and any conversion still flush in order once the library starts.
 */

export const GA4_MEASUREMENT_ID = 'G-0FTM2V6DK7';
export const GOOGLE_ADS_ID = 'AW-16665018583';
export const GOOGLE_TAG_SCRIPT_URL = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;

/** Wait after window load before the homepage looks for an idle slot. */
export const HOME_MIN_DELAY_MS = 3000;
/** Cap so a busy homepage cannot postpone the library forever. */
export const HOME_IDLE_TIMEOUT_MS = 2000;
/** Other entry routes still wait for idle, with a shorter cap. */
export const ROUTE_IDLE_TIMEOUT_MS = 1500;

export const GOOGLE_TAG_CONSENT_DEFAULT = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
} as const;

export interface IGoogleTagSchedule {
  minDelayMs: number;
  idleTimeoutMs: number;
}

export interface IPageViewParams {
  page_title: string;
  page_location: string;
  page_path: string;
}

export interface IMsvGoogleTagWindow extends Window {
  dataLayer: any[];
  gtag: (...args: any[]) => void;
  __msvGoogleTagScheduled?: boolean;
  __msvGoogleTagRequested?: boolean;
  __msvLandingPageViewQueued?: boolean;
  __msvLandingPageView?: IPageViewParams;
  __msvGoogleTagAbort?: AbortController;
}

export interface IScheduleGoogleTagOptions {
  ga4Id?: string;
  adsId?: string;
  anonymizeIp?: boolean;
}

export function isHomePath(pathname: string): boolean {
  return pathname === '/' || pathname === '';
}

/** Same host gate as public/index.html. Local builds do not download tags. */
export function isAnalyticsHost(hostname: string): boolean {
  return (
    hostname !== 'localhost' &&
    hostname !== '127.0.0.1' &&
    hostname !== '0.0.0.0'
  );
}

export function googleTagSchedule(pathname: string): IGoogleTagSchedule {
  if (isHomePath(pathname)) {
    return {
      minDelayMs: HOME_MIN_DELAY_MS,
      idleTimeoutMs: HOME_IDLE_TIMEOUT_MS,
    };
  }
  return {
    minDelayMs: 0,
    idleTimeoutMs: ROUTE_IDLE_TIMEOUT_MS,
  };
}

export function buildPageViewParams(
  pageTitle?: string,
  pageLocation?: string
): IPageViewParams {
  const href =
    pageLocation ||
    (typeof window !== 'undefined' ? window.location.href : '');
  let pagePath = '';
  if (typeof window !== 'undefined') {
    pagePath = window.location.pathname + window.location.search;
  }
  if (pageLocation) {
    try {
      const url = new URL(
        pageLocation,
        typeof window !== 'undefined' ? window.location.origin : undefined
      );
      pagePath = url.pathname + url.search;
    } catch {
      // Keep the live document path when pageLocation is not a URL.
    }
  }
  return {
    page_title:
      pageTitle || (typeof document !== 'undefined' ? document.title : ''),
    page_location: href,
    page_path: pagePath,
  };
}

function applyStoredConsent(gtag: (...args: any[]) => void): void {
  try {
    const raw = window.localStorage.getItem('consent_state');
    if (!raw) {
      return;
    }
    const stored = JSON.parse(raw) as {
      analytics?: boolean;
      ads?: boolean;
      marketing?: boolean;
    };
    if (!stored || typeof stored !== 'object') {
      return;
    }
    gtag('consent', 'update', {
      analytics_storage: stored.analytics ? 'granted' : 'denied',
      ad_storage: stored.ads ? 'granted' : 'denied',
      ad_user_data: stored.marketing ? 'granted' : 'denied',
      ad_personalization: stored.marketing ? 'granted' : 'denied',
    });
  } catch {
    // Unreadable storage keeps the denied default.
  }
}

function installGtagStub(win: IMsvGoogleTagWindow): void {
  win.dataLayer = win.dataLayer || [];
  if (typeof win.gtag !== 'function') {
    win.gtag = function gtag() {
      win.dataLayer.push(arguments);
    };
  }
}

function runWhenIdle(
  win: IMsvGoogleTagWindow,
  work: () => void,
  timeoutMs: number
): void {
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(() => work(), { timeout: timeoutMs });
    return;
  }
  win.setTimeout(work, timeoutMs);
}

function loadGoogleTagScript(
  win: IMsvGoogleTagWindow,
  ga4Id: string
): void {
  if (win.__msvGoogleTagRequested || document.getElementById('msv-google-tag')) {
    win.__msvGoogleTagRequested = true;
    return;
  }
  win.__msvGoogleTagRequested = true;
  const script = document.createElement('script');
  script.id = 'msv-google-tag';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`;
  script.setAttribute('fetchpriority', 'low');
  script.onerror = () => {
    win.__msvGoogleTagRequested = false;
    script.remove();
  };
  document.head.appendChild(script);
}

/**
 * Queue consent, both destinations, and the landing page view, then
 * download gtag.js once. A second call does nothing.
 * public/index.html is the production copy of this sequence so the
 * queue exists before React hydrates.
 */
export function scheduleSharedGoogleTag(
  options: IScheduleGoogleTagOptions = {}
): void {
  const win = window as unknown as IMsvGoogleTagWindow;
  if (win.__msvGoogleTagScheduled) {
    return;
  }
  win.__msvGoogleTagScheduled = true;

  const ga4Id = options.ga4Id || GA4_MEASUREMENT_ID;
  const adsId = options.adsId || GOOGLE_ADS_ID;
  const anonymizeIp = options.anonymizeIp ?? true;

  installGtagStub(win);
  const gtag = win.gtag;
  gtag('consent', 'default', { ...GOOGLE_TAG_CONSENT_DEFAULT });
  applyStoredConsent(gtag);
  gtag('js', new Date());
  gtag('config', ga4Id, {
    send_page_view: false,
    anonymize_ip: anonymizeIp,
  });
  gtag('config', adsId, {
    send_page_view: false,
  });

  const landingPageView = buildPageViewParams();
  win.__msvLandingPageView = landingPageView;
  win.__msvLandingPageViewQueued = true;
  gtag('event', 'page_view', landingPageView);

  const load = () => {
    loadGoogleTagScript(win, ga4Id);
    win.__msvGoogleTagAbort?.abort();
  };
  const plan = googleTagSchedule(win.location.pathname);
  const abort = new AbortController();
  win.__msvGoogleTagAbort = abort;

  const arm = () => {
    const startIdle = () => runWhenIdle(win, load, plan.idleTimeoutMs);
    if (plan.minDelayMs > 0) {
      win.setTimeout(startIdle, plan.minDelayMs);
      return;
    }
    startIdle();
  };

  if (document.readyState === 'complete') {
    arm();
  } else {
    win.addEventListener('load', arm, { once: true, signal: abort.signal });
  }

  win.addEventListener('pointerdown', load, {
    once: true,
    capture: true,
    passive: true,
    signal: abort.signal,
  });
  win.addEventListener('keydown', load, {
    once: true,
    capture: true,
    signal: abort.signal,
  });
}
