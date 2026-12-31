import { installGtagStub } from './client';
import {
  ANALYTICS_HOSTS as CONFIG_ANALYTICS_HOSTS,
  GOOGLE_ADS_DESTINATIONS,
  GOOGLE_ANALYTICS_DESTINATIONS,
  GOOGLE_TAG_CONSENT_DEFAULT as CONFIG_CONSENT_DEFAULT,
  GOOGLE_TAG_INSTALLATIONS,
  GOOGLE_TAG_MANAGER_CONTAINERS,
  PRIMARY_GA4_MEASUREMENT_ID,
  PRIMARY_GOOGLE_ADS_ID,
  googleTagManagerOwnsGoogleTag,
  googleTagScriptElementId,
  googleTagScriptUrl,
  isLiveGoogleTagId,
  type IGoogleTagDestination,
  type IGoogleTagInstallation,
} from './config';
import { applyStoredConsent as applyStoredTrackingConsent } from './consent';

/**
 * Google tag installations for GA4 and Google Ads.
 *
 * Destination IDs and loader IDs come from src/lib/tracking/config.ts.
 * G-PY0XJZNFX5 is the GA4 property and the loader for the shared tag
 * that also configures AW-16665018583. AW-17350740316 is a second
 * Google tag with its own gtag.js download. Both tags share one
 * dataLayer, one gtag function, and one consent state.
 * G-EW5S4BY15P stays unused. Do not add it as a second property.
 *
 * The homepage waits longer before those downloads. The first view has
 * little interaction data, and Lighthouse measures that URL. Commands
 * are queued on dataLayer immediately so the landing page view, UTMs,
 * and any conversion still flush in order once the library starts.
 *
 * The landing view also carries utm_source, utm_medium, utm_campaign,
 * the referring hostname, and ai_source when the visit came from a known
 * answer engine. GA4 already reads UTMs from the page URL. ai_source is
 * the extra label. The referrer path and query are left off so a prompt
 * is not stored.
 */

export const GA4_MEASUREMENT_ID = PRIMARY_GA4_MEASUREMENT_ID;
export const GOOGLE_ADS_ID = PRIMARY_GOOGLE_ADS_ID;
export const GOOGLE_TAG_SCRIPT_URL = googleTagScriptUrl(GA4_MEASUREMENT_ID);

/** Wait after window load before the homepage looks for an idle slot. */
export const HOME_MIN_DELAY_MS = 3000;
/** Cap so a busy homepage cannot postpone the library forever. */
export const HOME_IDLE_TIMEOUT_MS = 2000;
/** Other entry routes still wait for idle, with a shorter cap. */
export const ROUTE_IDLE_TIMEOUT_MS = 1500;

export const GOOGLE_TAG_CONSENT_DEFAULT = CONFIG_CONSENT_DEFAULT;

export interface IGoogleTagSchedule {
  minDelayMs: number;
  idleTimeoutMs: number;
}

export interface IPageViewParams {
  page_title: string;
  page_location: string;
  page_path: string;
  /** Hostname only, so a referrer query (often an AI prompt) is never sent. */
  page_referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  referrer_host?: string;
  ai_source?: string;
}

/**
 * Answer engines we can recognize from a hostname or a deliberate utm_source.
 * Keep this list aligned with the copy in public/index.html.
 */
export const AI_REFERRER_RULES: ReadonlyArray<{
  source: string;
  hosts: readonly string[];
}> = [
  { source: 'chatgpt', hosts: ['chatgpt.com', 'chat.openai.com'] },
  { source: 'perplexity', hosts: ['perplexity.ai'] },
  { source: 'claude', hosts: ['claude.ai'] },
  { source: 'gemini', hosts: ['gemini.google.com', 'bard.google.com'] },
  { source: 'copilot', hosts: ['copilot.microsoft.com', 'edgeservices.bing.com'] },
  { source: 'grok', hosts: ['grok.com', 'grok.x.ai'] },
  { source: 'deepseek', hosts: ['chat.deepseek.com', 'deepseek.com'] },
  { source: 'meta_ai', hosts: ['meta.ai'] },
  { source: 'mistral', hosts: ['chat.mistral.ai', 'mistral.ai'] },
  { source: 'poe', hosts: ['poe.com'] },
  { source: 'phind', hosts: ['phind.com'] },
  { source: 'you', hosts: ['you.com'] },
  { source: 'duckduckgo_ai', hosts: ['duck.ai'] },
];

/** utm_source values that mean the same thing as an AI referrer. */
export const AI_UTM_SOURCES: Readonly<Record<string, string>> = {
  chatgpt: 'chatgpt',
  openai: 'chatgpt',
  perplexity: 'perplexity',
  claude: 'claude',
  anthropic: 'claude',
  gemini: 'gemini',
  bard: 'gemini',
  copilot: 'copilot',
  grok: 'grok',
  deepseek: 'deepseek',
  meta_ai: 'meta_ai',
  mistral: 'mistral',
  poe: 'poe',
  phind: 'phind',
  'you.com': 'you',
  'duck.ai': 'duckduckgo_ai',
  ai: 'ai',
};

const ACQUISITION_STORAGE_KEY = 'msv_acquisition';
const ACQUISITION_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'referrer_host',
  'ai_source',
] as const;

export interface IMsvGoogleTagWindow extends Window {
  dataLayer: any[];
  gtag: (...args: any[]) => void;
  __msvGoogleTagScheduled?: boolean;
  __msvGoogleTagRequested?: boolean;
  __msvLandingPageViewQueued?: boolean;
  __msvLandingPageView?: IPageViewParams;
  __msvGoogleTagReady?: boolean;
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

const ANALYTICS_HOSTS = new Set<string>(CONFIG_ANALYTICS_HOSTS);

/**
 * Same host gate as public/index.html.
 * Local, Netlify preview, and branch hosts do not download the tag.
 */
export function isAnalyticsHost(hostname: string): boolean {
  return ANALYTICS_HOSTS.has(hostname.toLowerCase());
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
    ...readStoredAcquisition(),
  };
}

function safeAcquisitionToken(value: string): string {
  const trimmed = value.replace(/\+/g, ' ').trim();
  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    decoded = trimmed;
  }
  const cleaned = decoded.trim().slice(0, 100);
  if (!cleaned || cleaned.includes('@')) {
    return '';
  }
  return cleaned;
}

function queryValue(search: string, name: string): string {
  const query = search.charAt(0) === '?' ? search.slice(1) : search;
  if (!query) {
    return '';
  }
  const parts = query.split('&');
  for (let index = 0; index < parts.length; index += 1) {
    const pair = parts[index].split('=');
    const key = safeAcquisitionToken(pair[0] || '');
    if (key === name) {
      return safeAcquisitionToken(pair.slice(1).join('='));
    }
  }
  return '';
}

/** Hostname only. The path and query of a referrer can contain a prompt. */
export function referrerHostname(referrer: string): string {
  const match = /^https?:\/\/([^/?#]+)/i.exec(referrer.trim());
  if (!match) {
    return '';
  }
  return match[1].replace(/^www\./i, '').toLowerCase();
}

function hostMatches(hostname: string, suffix: string): boolean {
  return hostname === suffix || hostname.endsWith(`.${suffix}`);
}

function isOwnHost(hostname: string, currentHostname: string): boolean {
  const referrer = hostname.replace(/^www\./i, '').toLowerCase();
  const current = currentHostname.replace(/^www\./i, '').toLowerCase();
  return referrer === current || referrer === 'montessoriskyeview.com';
}

function aiSourceFromUtm(utmSource: string): string {
  return AI_UTM_SOURCES[utmSource.toLowerCase()] || '';
}

function aiSourceFromHost(hostname: string): string {
  const rule = AI_REFERRER_RULES.find(candidate =>
    candidate.hosts.some(host => hostMatches(hostname, host))
  );
  return rule ? rule.source : '';
}

/**
 * Landing-visit fields. UTMs come from the URL GA4 already uses.
 * ai_source is set from a known utm_source, otherwise from the referrer host.
 */
export function collectAcquisition(
  search: string,
  referrer: string,
  currentHostname: string
): Pick<
  IPageViewParams,
  | 'utm_source'
  | 'utm_medium'
  | 'utm_campaign'
  | 'referrer_host'
  | 'ai_source'
  | 'page_referrer'
> {
  const utmSource = queryValue(search, 'utm_source');
  const utmMedium = queryValue(search, 'utm_medium');
  const utmCampaign = queryValue(search, 'utm_campaign');
  const extractedHost = referrerHostname(referrer);
  const host =
    extractedHost && !isOwnHost(extractedHost, currentHostname)
      ? extractedHost
      : '';
  const aiSource = aiSourceFromUtm(utmSource) || (host ? aiSourceFromHost(host) : '');
  return {
    ...(utmSource ? { utm_source: utmSource } : {}),
    ...(utmMedium ? { utm_medium: utmMedium } : {}),
    ...(utmCampaign ? { utm_campaign: utmCampaign } : {}),
    ...(host ? { referrer_host: host, page_referrer: `https://${host}/` } : {}),
    ...(aiSource ? { ai_source: aiSource } : {}),
  };
}

function readStoredAcquisition(): Pick<
  IPageViewParams,
  'utm_source' | 'utm_medium' | 'utm_campaign' | 'referrer_host' | 'ai_source'
> {
  try {
    const raw = window.sessionStorage.getItem(ACQUISITION_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const fields: Record<string, string> = {};
    ACQUISITION_KEYS.forEach(key => {
      const value = parsed[key];
      if (typeof value !== 'string' || !value || value.length > 100 || value.includes('@')) {
        return;
      }
      if (key === 'referrer_host' && !/^[a-z0-9.-]+$/.test(value)) {
        return;
      }
      fields[key] = value;
    });
    return fields;
  } catch {
    return {};
  }
}

function persistAcquisition(
  fields: Pick<
    IPageViewParams,
    'utm_source' | 'utm_medium' | 'utm_campaign' | 'referrer_host' | 'ai_source'
  >
): void {
  const stored: Record<string, string> = {};
  ACQUISITION_KEYS.forEach(key => {
    const value = fields[key];
    if (value) {
      stored[key] = value;
    }
  });
  if (Object.keys(stored).length === 0) {
    return;
  }
  try {
    // This document's landing wins. Later route changes read it back.
    window.sessionStorage.setItem(ACQUISITION_STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Private mode, or a sandbox without sessionStorage, still sends the hit.
  }
}

function applyStoredConsent(): void {
  applyStoredTrackingConsent();
}

/**
 * Update the landing hit while it is still sitting on dataLayer.
 * Returns false once gtag.js has started, or when no landing hit exists.
 * A title-only patch is ignored after the visitor has left that URL.
 * Pass currentPath when the caller knows the route, such as the router
 * location. Otherwise the live document URL is the visitor's location.
 */
export function patchQueuedLandingPage(
  patch: Partial<Pick<IPageViewParams, 'page_title' | 'page_location' | 'page_path'>>,
  currentPath?: string
): boolean {
  const win = window as unknown as IMsvGoogleTagWindow;
  const landing = win.__msvLandingPageView;
  if (!landing || win.__msvGoogleTagReady) {
    return false;
  }
  const titleOnly =
    patch.page_title !== undefined &&
    patch.page_location === undefined &&
    patch.page_path === undefined;
  if (titleOnly) {
    const visitorPath =
      currentPath ?? `${win.location.pathname}${win.location.search}`;
    if (landing.page_path && landing.page_path !== visitorPath) {
      return false;
    }
  }
  if (patch.page_title !== undefined) landing.page_title = patch.page_title;
  if (patch.page_location !== undefined) landing.page_location = patch.page_location;
  if (patch.page_path !== undefined) landing.page_path = patch.page_path;
  return true;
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
  loaderId: string
): void {
  const scriptId = googleTagScriptElementId(loaderId);
  if (document.getElementById(scriptId)) {
    return;
  }
  const script = document.createElement('script');
  script.id = scriptId;
  script.async = true;
  script.src = googleTagScriptUrl(loaderId);
  script.setAttribute('fetchpriority', 'low');
  script.onload = () => {
    win.__msvGoogleTagReady = true;
  };
  script.onerror = () => {
    win.__msvGoogleTagRequested = false;
    script.remove();
  };
  document.head.appendChild(script);
}

function loadGoogleTagScripts(
  win: IMsvGoogleTagWindow,
  loaderIds: readonly string[]
): void {
  if (win.__msvGoogleTagRequested) {
    return;
  }
  win.__msvGoogleTagRequested = true;
  loaderIds.forEach(loaderId => {
    loadGoogleTagScript(win, loaderId);
  });
}

function destinationConfig(
  destination: IGoogleTagDestination,
  anonymizeIp?: boolean
): Record<string, unknown> {
  const config: Record<string, unknown> = {
    send_page_view: destination.sendPageView,
  };
  if (destination.id.startsWith('G-') || destination.anonymizeIp !== undefined) {
    config.anonymize_ip = anonymizeIp ?? destination.anonymizeIp ?? true;
  }
  return config;
}

function liveInstallations(
  anonymizeIp?: boolean
): IGoogleTagInstallation[] {
  return GOOGLE_TAG_INSTALLATIONS.map(installation => ({
    loaderId: installation.loaderId,
    destinations: installation.destinations.map(destination => ({
      ...destination,
      ...(destination.id.startsWith('G-')
        ? { anonymizeIp: anonymizeIp ?? destination.anonymizeIp ?? true }
        : {}),
    })),
  }));
}

/**
 * Production and the HTML bootstrap use the live installation list.
 * Tests may pass a custom GA4 or Ads ID; that path still builds one
 * installation so the existing override API keeps working.
 * A production call with the primary IDs still loads every live tag.
 */
function installationsForSchedule(
  options: IScheduleGoogleTagOptions
): IGoogleTagInstallation[] {
  const ga4IsLive = !options.ga4Id || options.ga4Id === PRIMARY_GA4_MEASUREMENT_ID;
  const adsIsLive = !options.adsId || isLiveGoogleTagId(options.adsId);
  if (ga4IsLive && adsIsLive) {
    return liveInstallations(options.anonymizeIp);
  }

  const destinations: IGoogleTagDestination[] = [];
  if (options.ga4Id) {
    destinations.push({
      id: options.ga4Id,
      sendPageView: false,
      anonymizeIp: options.anonymizeIp ?? true,
    });
  } else {
    GOOGLE_ANALYTICS_DESTINATIONS.forEach(destination => {
      destinations.push({
        ...destination,
        anonymizeIp: options.anonymizeIp ?? destination.anonymizeIp,
      });
    });
  }
  if (options.adsId && !GOOGLE_ADS_DESTINATIONS.some(destination => destination.id === options.adsId)) {
    destinations.push({
      id: options.adsId,
      sendPageView: false,
    });
  } else if (!options.adsId) {
    GOOGLE_ADS_DESTINATIONS.forEach(destination => {
      destinations.push(destination);
    });
  } else {
    destinations.push({
      id: options.adsId,
      sendPageView: false,
    });
  }

  return [
    {
      loaderId: destinations[0]?.id || GA4_MEASUREMENT_ID,
      destinations,
    },
  ];
}

function loadGoogleTagManagerContainers(win: IMsvGoogleTagWindow): void {
  GOOGLE_TAG_MANAGER_CONTAINERS.forEach(container => {
    const scriptId = `msv-gtm-${container.containerId}`;
    if (document.getElementById(scriptId)) {
      return;
    }
    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push({
      'gtm.start': Date.now(),
      event: 'gtm.js',
    });
    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${container.containerId}`;
    script.setAttribute('fetchpriority', 'low');
    document.head.appendChild(script);
  });
}

/**
 * Queue consent, every configured destination, and the landing page view,
 * then download one gtag.js file per installation. A second call does
 * nothing. public/index.html is the production copy of this sequence so
 * the queue exists before React hydrates.
 */
export function scheduleSharedGoogleTag(
  options: IScheduleGoogleTagOptions = {}
): void {
  const win = window as unknown as IMsvGoogleTagWindow;
  if (win.__msvGoogleTagScheduled) {
    return;
  }
  win.__msvGoogleTagScheduled = true;

  const installations = installationsForSchedule(options);
  const configuredIds = new Set<string>();

  installGtagStub(win);
  const gtag = win.gtag;
  gtag('consent', 'default', { ...GOOGLE_TAG_CONSENT_DEFAULT });
  applyStoredConsent();
  gtag('js', new Date());
  installations.forEach(installation => {
    installation.destinations.forEach(destination => {
      if (configuredIds.has(destination.id)) {
        return;
      }
      configuredIds.add(destination.id);
      gtag('config', destination.id, destinationConfig(destination, options.anonymizeIp));
    });
  });

  const acquisition = collectAcquisition(
    win.location.search,
    typeof document !== 'undefined' ? document.referrer : '',
    win.location.hostname
  );
  persistAcquisition(acquisition);
  // A tagged link keeps the UTMs already on the URL. An untagged AI
  // referrer would otherwise show up as a bare domain, or as direct.
  if (acquisition.ai_source && !acquisition.utm_source) {
    gtag('set', {
      campaign_source: acquisition.ai_source,
      campaign_medium: 'ai',
    });
  }

  const landingPageView = {
    ...buildPageViewParams(),
    ...acquisition,
  };
  win.__msvLandingPageView = landingPageView;
  win.__msvLandingPageViewQueued = true;
  gtag('event', 'page_view', landingPageView);

  const load = () => {
    if (!googleTagManagerOwnsGoogleTag()) {
      loadGoogleTagScripts(
        win,
        installations.map(installation => installation.loaderId)
      );
    }
    loadGoogleTagManagerContainers(win);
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
