/**
 * Central analytics event catalog.
 *
 * This file is the single source of truth for every GA4 event the site
 * can send and the exact parameter shape each event carries. Nothing
 * else in the app should hard-code a GA4 event-name string.
 *
 * The process for adding a new analytics event is:
 *   1. Add a parameter interface below (or reuse an existing one).
 *   2. Add the event to IAnalyticsEventMap, keyed by its GA4 event name.
 *   3. Add a stable key for it to ANALYTICS_EVENTS.
 *   4. Fire it through trackTypedEvent() (src/utils/analytics.ts), or a
 *      small feature helper that wraps trackTypedEvent.
 *
 * Because trackTypedEvent is generic over this map, step 2 makes the new
 * event's parameters strongly typed at every call site automatically.
 *
 * Privacy rule (see CLAUDE.md and docs/GOOGLE_TRACKING.md): never add a
 * parameter that can carry a name, email address, phone number, free-text
 * message, street address, or a referrer path/query.
 */

import type { IPageViewParams } from './googleTag';

// ============================================================================
// SHARED PARAMETER TYPES
// ============================================================================

/** How a visitor reached out. The address or number itself is never sent. */
export type ContactMethod = 'phone' | 'email';

/** Teacher form variants. `screening` is a key event; `hours` is not. */
export type TeachFormName = 'screening' | 'hours';

/** `select_content` discriminator. */
export type ContentType = 'enrollment' | 'cta';

/**
 * Where a tracked CTA lives. Known locations give autocomplete; any other
 * string is still accepted so adding a page does not require editing this
 * file. Prefer an existing value when one fits.
 */
export type KnownCtaLocation =
  | 'site'
  | 'header'
  | 'footer'
  | 'drawer'
  | 'mobile_bar'
  | 'home'
  | 'home_hero'
  | 'home_fit'
  | 'home_contact'
  | 'contact'
  | 'privacy'
  | 'tour'
  | 'schedule'
  | 'faq'
  | 'teachers'
  | 'philosophy'
  | 'parent_involvement'
  | 'location'
  | 'giveaway'
  | 'farm_animal_time'
  | 'donations'
  | 'family_business'
  | 'registration'
  | 'enrollment'
  | 'enrollments'
  | 'blog';

// The `(string & {})` member keeps literal autocomplete while allowing any
// string, so a new page can pass its own location without a schema edit.
// eslint-disable-next-line @typescript-eslint/ban-types
export type CtaLocation = KnownCtaLocation | (string & {});

/**
 * Same-tab navigations must survive unload, so the hit is sent with a
 * beacon. Mix this into any event that can fire right before navigating.
 */
export interface IBeaconParam {
  transport_type?: 'beacon';
}

// ============================================================================
// PER-EVENT PARAMETER TYPES
// ============================================================================

/** Phone or email click. The contact detail itself is never a parameter. */
export interface IContactClickParams extends IBeaconParam {
  method: ContactMethod;
  cta_location?: CtaLocation;
}

/** Google Ads conversion hit. `send_to` is a configured conversion label. */
export interface IConversionEventParams extends IBeaconParam {
  send_to: string;
  value?: number;
  currency?: string;
}

/** Enrollment intent click. Not a completed application. */
export interface IEnrollmentSelectContentParams extends IBeaconParam {
  content_type: 'enrollment';
  /** Enrollment period id, e.g. `fall-2026`. */
  item_id: string;
  cta_location: CtaLocation;
}

/** In-site CTA click, such as Book a Tour. Not a lead. */
export interface ICtaSelectContentParams extends IBeaconParam {
  content_type: 'cta';
  cta_name: string;
  cta_location: CtaLocation;
  destination: string;
}

export type ISelectContentParams =
  | IEnrollmentSelectContentParams
  | ICtaSelectContentParams;

/** Successful tour request, fired only after the server accepts it. */
export interface ITourSubmitParams {
  source_page: string;
  child_count: string;
  program_interest: string;
}

/** Teacher screening or hours form saved. */
export interface ITeachFormSubmitParams {
  form_name: TeachFormName;
}

/** First focus on a tracked form. Not a key event. */
export interface IFormStartParams {
  form_name: string;
}

/** Tour field identifiers. Never the value the visitor typed. */
export type TourAnalyticsFieldName =
  | 'parent_name'
  | 'phone'
  | 'email'
  | 'child_count'
  | 'child_ages'
  | 'program_interest'
  | 'preferred_times'
  | 'heard_about'
  | 'message';

/**
 * A visitor left a form field. `filled` is whether the field had content.
 * The typed value is never a parameter.
 */
export interface IFormFieldParams {
  form_name: string;
  field_name: TourAnalyticsFieldName;
  filled: boolean;
}

/** One Web Vitals sample. Universal Analytics parameter names. */
export interface IWebVitalsParams {
  event_category: 'Web Vitals';
  event_label: string;
  value: number;
  non_interaction: true;
}

// ============================================================================
// EVENT MAP — keyed by the GA4 event name
// ============================================================================

/**
 * Maps each GA4 event name to its parameter shape. Add an entry here and
 * trackTypedEvent() immediately enforces the shape at every call site.
 */
export interface IAnalyticsEventMap {
  page_view: IPageViewParams;
  tour_submit: ITourSubmitParams;
  teach_form_submit: ITeachFormSubmitParams;
  contact_click: IContactClickParams;
  select_content: ISelectContentParams;
  form_start: IFormStartParams;
  form_field: IFormFieldParams;
  web_vitals: IWebVitalsParams;
  conversion: IConversionEventParams;
}

/** Every GA4 event name the site is allowed to send. */
export type AnalyticsEventName = keyof IAnalyticsEventMap;

/** Parameters for a specific event name. */
export type AnalyticsEventParams<K extends AnalyticsEventName> =
  IAnalyticsEventMap[K];

/**
 * Stable, importable keys for the event names, so components reference a
 * constant instead of retyping the string. Values are the GA4 event names.
 */
export const ANALYTICS_EVENTS = {
  pageView: 'page_view',
  tourSubmit: 'tour_submit',
  teachFormSubmit: 'teach_form_submit',
  contactClick: 'contact_click',
  selectContent: 'select_content',
  formStart: 'form_start',
  formField: 'form_field',
  webVitals: 'web_vitals',
  conversion: 'conversion',
} as const satisfies Record<string, AnalyticsEventName>;

export type AnalyticsEventKey = keyof typeof ANALYTICS_EVENTS;

// ============================================================================
// REQUESTED FUNNEL NAMES → LIVE GA4 EVENTS
// ============================================================================

/**
 * Product briefs sometimes name a funnel step that this site already
 * records under a live GA4 event. Implementation must reuse the live
 * name. Sending a second hit for the same action would duplicate
 * conversions and break historical reports.
 *
 * `tour_page_view` is omitted on purpose: AnalyticsRouteTracker already
 * sends one `page_view` for `/tour`. A second custom page-view event
 * would duplicate that automatic hit.
 *
 * `tour_booking_complete` is omitted: a successful tour form is a
 * request. Staff schedule the visit later. There is no in-app signal
 * that an appointment actually happened.
 */
export const REQUESTED_EVENT_MAP = {
  tour_cta_click: {
    liveEvent: ANALYTICS_EVENTS.selectContent,
    when: 'Book a Tour click. Parameters: content_type cta, cta_name book_tour, cta_location, destination /tour.',
  },
  tour_form_start: {
    liveEvent: ANALYTICS_EVENTS.formStart,
    when: 'First focus on the tour form. Parameter: form_name tour.',
  },
  tour_form_submit: {
    liveEvent: ANALYTICS_EVENTS.tourSubmit,
    when: 'Tour request accepted by the server. Not validation failure or mail failure.',
  },
  contact_click: {
    liveEvent: ANALYTICS_EVENTS.contactClick,
    when: 'Phone or email click. Parameter method is phone or email.',
  },
  phone_click: {
    liveEvent: ANALYTICS_EVENTS.contactClick,
    when: 'Covered by contact_click with method phone. Do not send a second phone_click hit.',
  },
  email_click: {
    liveEvent: ANALYTICS_EVENTS.contactClick,
    when: 'Covered by contact_click with method email. Do not send a second email_click hit.',
  },
} as const satisfies Record<
  string,
  { liveEvent: AnalyticsEventName; when: string }
>;

export type RequestedEventName = keyof typeof REQUESTED_EVENT_MAP;
