/**
 * Compatibility re-exports. The Google tag implementation lives in
 * src/lib/tracking so destination IDs, initialization, and page-view
 * helpers stay in one place.
 */
export {
  AI_REFERRER_RULES,
  AI_UTM_SOURCES,
  GA4_MEASUREMENT_ID,
  GOOGLE_ADS_ID,
  GOOGLE_TAG_CONSENT_DEFAULT,
  GOOGLE_TAG_SCRIPT_URL,
  HOME_IDLE_TIMEOUT_MS,
  HOME_MIN_DELAY_MS,
  ROUTE_IDLE_TIMEOUT_MS,
  buildPageViewParams,
  collectAcquisition,
  googleTagSchedule,
  isAnalyticsHost,
  isHomePath,
  patchQueuedLandingPage,
  referrerHostname,
  scheduleSharedGoogleTag,
} from '../lib/tracking/googleTag';
export type {
  IGoogleTagSchedule,
  IMsvGoogleTagWindow,
  IPageViewParams,
  IScheduleGoogleTagOptions,
} from '../lib/tracking/googleTag';
