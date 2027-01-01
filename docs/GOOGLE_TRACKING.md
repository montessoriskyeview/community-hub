# Google tracking

This site can install more than one Google tag. Destination IDs, tag installations, conversion labels, and optional Tag Manager containers live in `src/lib/tracking/config.ts`.

The production page still queues consent, destination config, and the landing `page_view` in `public/index.html` so a fast visit is recorded before React hydrates. `src/lib/tracking/googleTag.ts` is the same sequence for the React fallback. Those two copies must stay aligned.

## Current destinations

| Product | ID | Role |
| --- | --- | --- |
| GA4 | `G-PY0XJZNFX5` | Live analytics property. Loader for the shared GA4 / primary Ads tag |
| Google Ads | `AW-16665018583` | Primary Ads account. Configured on the GA4 tag. Owns the current conversion labels |
| Google Ads | `AW-17350740316` | Second Google tag. Tour lead conversion fires after a successful request |
| GA4 | `G-EW5S4BY15P` | Unused. Do not add it as a second property |
| Tag Manager | none | Supported in config, not installed |

Conversion labels:

| Action | `send_to` |
| --- | --- |
| Email click | `AW-16665018583/Z8tpCOHniPQaENeBwIo-` |
| Phone click | `AW-16665018583/mY27CN7niPQaENeBwIo-` |
| Enrollment click | `AW-16665018583/vFD0CPHVzcgZENeBwIo-` |
| Tour lead, after successful submit | `AW-17350740316/DL7BCNCnuNkdENySvdFA` |

The retired slot label `AW-16665018583/J6ldCMiWifQaENeBwIo-` stays unused.

`AW-17350740316` is its own Google tag, with loader `https://www.googletagmanager.com/gtag/js?id=AW-17350740316`. It is configured with `send_page_view: false`, matching the other destinations. The site still sends one explicit `page_view` without `send_to`, so that hit is available to every configured destination. The tour lead conversion is not a `/tour` page view. The confirmation stays on `/tour` after a successful request, and `trackTourLeadConversion()` fires once at that moment. Do not paste the Ads event snippet into the page head, and do not set this conversion to count every `/tour` visit. Existing email, phone, and enrollment conversions still send to `AW-16665018583/...` labels.

## How initialization works

1. On `montessoriskyeview.com` and `www.montessoriskyeview.com`, `public/index.html` installs one `gtag` stub, sets Consent Mode defaults, applies any saved `consent_state`, calls `gtag('js', new Date())` once, configures every live destination with `send_page_view: false`, and queues one landing `page_view`.
2. The homepage waits 3 seconds after load, then an idle slot, before downloading `gtag.js`. Other entry routes wait only for idle. A click or keypress starts the downloads immediately.
3. One file is downloaded per installation:
   - `https://www.googletagmanager.com/gtag/js?id=G-PY0XJZNFX5`
   - `https://www.googletagmanager.com/gtag/js?id=AW-17350740316`
   `AW-16665018583` stays a `gtag('config')` on the GA4 tag, not a third script.
4. React calls `scheduleSharedGoogleTag()` as a fallback. `__msvGoogleTagScheduled` makes a second call a no-op, including when the HTML bootstrap already ran.
5. `AnalyticsRouteTracker` skips the first SPA view when the landing hit is already queued, then sends one `page_view` per later path or search change.

Localhost, Netlify previews, tests, and development builds do not download the tag.

Both tags share one `dataLayer`, one `gtag` function, and one consent state. Do not paste a second Google tag snippet into the page.

## Consent

Consent Mode is the existing gate:

- Default: analytics storage granted; ad storage, ad user data, and ad personalization denied
- Saved choices in `localStorage` key `consent_state`
- `ConsentBanner` updates those four fields through `updateConsent`

Tracking functions still queue commands when the library has not loaded. Google decides what to store from the current consent state. Do not add a second consent check that drops Ads conversions while advertising storage is denied; that would change the current conversion behavior. The second tag uses the same consent state.

## Application API

Every GA4 event the site can send is cataloged in `src/lib/tracking/schema.ts`. That file is the single source of truth for event names and for the parameter shape of each event. Nothing else should hard-code a GA4 event-name string.

The standard way to fire an event is `trackTypedEvent` from `src/utils/analytics.ts`. It is generic over the catalog, so the event name must be one that exists in the schema and the parameters are checked against that event's declared shape at compile time:

```ts
import { trackTypedEvent } from '../../utils/analytics';
import { ANALYTICS_EVENTS } from '../../lib/tracking';

trackTypedEvent(ANALYTICS_EVENTS.contactClick, {
  method: 'email',
  cta_location: 'footer',
});
```

`trackTypedEvent` lives in `src/lib/tracking/dispatch.ts`. Tests record the event, development logs it, and production queues it on the Google tag. `src/utils/analytics.ts` re-exports that dispatcher so existing call sites keep working. `trackCustomEvent` in this library uses the same sink, so both import paths share one environment, one PII gate, and one once-key table.

Every hit is sanitized before it is recorded: keys such as `email`, `phone`, `name`, and `message` are dropped, and string values that look like an email address or a phone number are dropped. Conversion labels and page URLs are kept. A blocked or missing Google tag never throws into the React tree.

Pass `{ onceKey }` when a hit must fire once for the page lifetime, such as `form_start` or a confirmation view. Click helpers omit `onceKey` so a second click still records.

## Requested funnel names

Product briefs sometimes use names that this site already records. Implementation reuses the live GA4 event. `REQUESTED_EVENT_MAP` in `src/lib/tracking/schema.ts` is the mapping.

| Requested name | Live GA4 event | Notes |
| --- | --- | --- |
| `tour_cta_click` | `select_content` | Book a Tour click. `cta_name: book_tour`, `cta_location`, `destination: /tour` |
| `tour_page_view` | `page_view` | Do not add a second event. `AnalyticsRouteTracker` already sends one `page_view` for `/tour` |
| `tour_form_start` | `form_start` | First focus on the tour form. `form_name: tour` |
| Tour field completed | `form_field` | Sent when focus leaves a field. `form_name: tour`, `field_name`, `filled`. Never the typed value |
| `tour_form_submit` | `tour_submit` | Only after the server accepts the request |
| `contact_click` | `contact_click` | Already live. `method` is `phone` or `email` |
| `phone_click` | `contact_click` | Same hit as phone `contact_click`. Do not send a second event |
| `email_click` | `contact_click` | Same hit as email `contact_click`. Do not send a second event |
| `tour_booking_complete` | none | Do not implement. A successful form is a request. Staff schedule the visit later |

Keep the live names. Renaming `tour_submit` or replacing `contact_click` would break historical reports and the existing Ads pairing.

Components can keep using the existing feature helpers in `src/utils/analytics.ts`, which are now built on the catalog:

- `trackEmailConversion`
- `trackPhoneConversion`
- `trackEnrollmentSelect`
- `trackBookTour`
- `trackTourLeadConversion`
- `trackFormStart`
- `trackTourFormField`
- `trackPageView`

Prefer a feature helper when one already exists, and `trackTypedEvent` for everything else. `trackEvent(name, params)` with a raw string stays only for dynamic or legacy names; new events should go through the typed catalog.

New code can import from `src/lib/tracking`:

```ts
import {
  initializeGoogleTracking,
  sendEventToDestinations,
  trackConversion,
  trackCustomEvent,
  trackPageView,
} from '../lib/tracking';
```

- `initializeGoogleTracking()` starts the shared tags on a public production host.
- `trackPageView()` sends a GA4 page view with the current acquisition fields.
- `trackTypedEvent(name, params, options?)` is the typed GA4 entry point. Pass `{ onceKey }` for one-shot hits.
- `trackCustomEvent(name, params)` sends a cataloged GA4 event through the same dispatcher.
- `trackConversion('email' | 'phone' | 'enrollment' | 'tourLead')` sends the configured Ads conversion.
- `sendEventToDestinations(name, destinations, params)` sends one event to specific destination IDs.

Call conversion helpers from click or submit handlers. Do not call them during render. Pass `onceKey` only when a conversion must fire once for the page lifetime, such as a confirmation view. Click helpers omit `onceKey` so a second click still records a second conversion.

## Add an analytics event

Event names and parameters are centralized and strongly typed in `src/lib/tracking/schema.ts`. To add a new event:

1. Add a parameter interface to `src/lib/tracking/schema.ts` (or reuse an existing one). Keep it free of names, email addresses, phone numbers, free-text messages, street addresses, and referrer paths or queries.
2. Add the event to `IAnalyticsEventMap`, keyed by its GA4 event name.
3. Add a stable key for it to `ANALYTICS_EVENTS` (the `satisfies` clause enforces that the value is a real event name).
4. Fire it with `trackTypedEvent(ANALYTICS_EVENTS.yourEvent, params)`, or wrap that call in a small feature helper when several call sites share it (see `trackBookTour`, `trackEnrollmentSelect`, and `src/tour/analytics.ts` for examples).

Because `trackTypedEvent` is generic over `IAnalyticsEventMap`, step 2 makes the new event's parameters strongly typed at every call site. Passing the wrong event name, a missing required parameter, or a bad value is a compile error caught by `npm run validate`.

```ts
// src/lib/tracking/schema.ts
export interface INewsletterSignupParams {
  cta_location: CtaLocation;
}

export interface IAnalyticsEventMap {
  // ...existing events...
  newsletter_signup: INewsletterSignupParams;
}

export const ANALYTICS_EVENTS = {
  // ...existing keys...
  newsletterSignup: 'newsletter_signup',
} as const satisfies Record<string, AnalyticsEventName>;
```

Reserve conversion labels (`send_to`) for `CONVERSION_ACTIONS` in `src/lib/tracking/config.ts`; the catalog describes GA4 events, not the Ads account that owns a conversion. After adding an event, run `npm run test:analytics`.

## Add a Google tag installation

Use a real ID from the Google product. Do not invent one. `GOOGLE_TAG_INSTALLATIONS` is the source of truth for which scripts download.

1. Add the installation to `GOOGLE_TAG_INSTALLATIONS` in `src/lib/tracking/config.ts`:

```ts
export const GOOGLE_TAG_INSTALLATIONS = [
  {
    loaderId: 'G-PY0XJZNFX5',
    destinations: [
      { id: 'G-PY0XJZNFX5', sendPageView: false, anonymizeIp: true },
      { id: 'AW-16665018583', sendPageView: false },
    ],
  },
  {
    loaderId: 'AW-17350740316',
    destinations: [
      { id: 'AW-17350740316', sendPageView: false },
    ],
  },
  {
    loaderId: 'AW-XXXXXXXXXX',
    destinations: [
      { id: 'AW-XXXXXXXXXX', sendPageView: false },
    ],
  },
];
```

2. Mirror the new `gtag('config', 'AW-XXXXXXXXXX', { send_page_view: false })` call and the matching `gtag/js?id=AW-XXXXXXXXXX` download in `public/index.html`. Give the script a unique id such as `msv-google-tag-AW-XXXXXXXXXX`.
3. Keep one `dataLayer`, one `gtag` function, and one `gtag('js')` call.
4. Keep `send_page_view: false` on every destination.
5. Use the same homepage delay, idle wait, and interaction shortcut for every tag. Do not download a later tag earlier than the first.
6. Point new conversion labels at the account that owns them.
7. Run `node scripts/validate-analytics.js` and the analytics tests.

## Add a Google Ads destination on an existing tag

Use this when the Ads account should share an existing loader, not when Google asked for a separate tag install.

1. Add the account to the matching installation's `destinations` list in `src/lib/tracking/config.ts`.
2. Add the same `gtag('config', 'AW-XXXXXXXXXX', { send_page_view: false })` call to the production bootstrap in `public/index.html`.
3. Do not add `gtag/js?id=AW-XXXXXXXXXX` unless that account needs its own tag installation.
4. Point new conversion labels at the account that owns them.
5. Run `node scripts/validate-analytics.js` and the analytics tests.

## Add a Google Analytics destination

1. Add the property to the matching installation in `GOOGLE_TAG_INSTALLATIONS`.
2. Add the matching `gtag('config', 'G-XXXXXXXXXX', ...)` call to `public/index.html`.
3. Keep `send_page_view: false` so the landing hit and `AnalyticsRouteTracker` remain the only page views.
4. Leave `G-EW5S4BY15P` unused unless there is an explicit decision to enable it.
5. Download a second `gtag.js` file only when that property needs its own tag installation.

## Add a Google Tag Manager container

Tag Manager is supported so a future container can share this `dataLayer`. It is not installed today.

1. Add the container to `GOOGLE_TAG_MANAGER_CONTAINERS`:

```ts
export const GOOGLE_TAG_MANAGER_CONTAINERS = [
  { containerId: 'GTM-XXXXXXX', ownsGoogleTag: true },
];
```

2. Set `ownsGoogleTag: true` only when GTM will configure GA4 and Ads. The site then skips the `gtag.js` downloads so destinations are not initialized twice.
3. If GTM does not own the Google tag, leave `ownsGoogleTag` unset and keep GA4/Ads config in this module. Do not also create the same tags inside GTM.
4. Mirror the container load in `public/index.html` if the HTML bootstrap remains the production entry.

## Add a conversion action

1. Create the conversion in Google Ads and copy the full `AW-.../...` label.
2. Add it to `CONVERSION_ACTIONS` in `src/lib/tracking/config.ts`:

```ts
export const CONVERSION_ACTIONS = {
  email: { name: 'email', sendTo: 'AW-16665018583/Z8tpCOHniPQaENeBwIo-', value: 1.0, currency: 'USD' },
  phone: { name: 'phone', sendTo: 'AW-16665018583/mY27CN7niPQaENeBwIo-' },
  enrollment: { name: 'enrollment', sendTo: 'AW-16665018583/vFD0CPHVzcgZENeBwIo-' },
  tourLead: { name: 'tourLead', sendTo: 'AW-17350740316/DL7BCNCnuNkdENySvdFA' },
};
```

3. Keep existing event names and labels unchanged unless Ads itself changes.
4. Export a helper from `src/utils/analytics.ts` if several components need the same pair of GA4 event plus Ads conversion.

## Track a conversion from a React component

```tsx
import { trackConversion } from '../../lib/tracking';
import { trackPhoneConversion } from '../../utils/analytics';

function CallLink() {
  return (
    <a href="tel:+17605340671" onClick={() => trackPhoneConversion('contact')}>
      Call
    </a>
  );
}

function ExampleNewAction() {
  return (
    <button type="button" onClick={() => trackConversion('enrollment')}>
      Continue
    </button>
  );
}
```

Existing contact and enrollment buttons already call the analytics helpers. Prefer those helpers so GA4 events and Ads conversions stay paired.

## Verify funnel events in GA4 DebugView

Localhost and preview hosts do not load the Google tag. Use the live site, or a production build on an allow-listed host.

1. Open [GA4 DebugView](https://analytics.google.com/) for property `G-PY0XJZNFX5`.
2. Connect the site in [Google Tag Assistant](https://tagassistant.google.com/), or add `?debug_mode=true` if you already use that debug path. Do not change the property ID or destination config.
3. Walk the funnel and confirm these live event names. The brief names in parentheses are the same actions; they are not sent as extra hits.

| Action | DebugView event | Parameters to confirm |
| --- | --- | --- |
| Book a Tour click (`tour_cta_click`) | `select_content` | `content_type: cta`, `cta_name: book_tour`, `cta_location`, `destination: /tour` |
| Open `/tour` (`tour_page_view`) | `page_view` | `page_path` is `/tour`. There is no second `tour_page_view` event |
| First focus on the tour form (`tour_form_start`) | `form_start` | `form_name: tour`. A second focus on the same visit does not send another hit |
| Leave a tour field | `form_field` | `field_name` such as `parent_name` or `email`, plus `filled`. No name, phone, email, or message text |
| Successful tour request (`tour_form_submit`) | `tour_submit` | `source_page`, `child_count`, `program_interest`. No name, email, or phone |
| Failed validation or mail failure | none of the lead events | No `tour_submit` and no tour-lead `conversion` |
| Phone click (`phone_click`) | `contact_click` | `method: phone`, `cta_location`. Plus Ads `conversion` |
| Email click (`email_click`) | `contact_click` | `method: email`, `cta_location`. Plus Ads `conversion` |

4. Confirm payloads never contain a name, email address, phone number, message, or street address.
5. Confirm a route change still sends one `page_view`, and that clicking Book a Tour, phone, or email twice sends two hits.

## Configure Key Events in GA4

Do this in GA4 Admin after the events appear. Do not mark Book a Tour, phone, email, or a `/tour` page view as a lead.

1. Open Admin → Events for `G-PY0XJZNFX5`.
2. Mark `tour_submit` as a key event.
3. Mark `teach_form_submit` as a key event, then add a condition or audience if you only want `form_name = screening`. Hours submits use the same event name with `form_name = hours`.
4. Leave `select_content`, `form_start`, `contact_click`, and `page_view` as ordinary events unless you later decide a CTA click should be a key event.
5. Register custom dimensions if you want them in standard reports: `cta_location`, `cta_name`, `form_name`, `field_name`, `filled`, `child_count`, `program_interest`, `ai_source`.
6. Do not create a `tour_booking_complete` event. A successful form is a request. Staff schedule the visit later.

## Register tour field dimensions

The site already sends `form_field` with `field_name` and `filled`. GA4 will not show those parameters in standard reports until they are registered. This is an Admin step; the website cannot create the dimensions.

1. Open Admin → Custom definitions for `G-PY0XJZNFX5`.
2. Create an event-scoped custom dimension named `Tour field` with event parameter `field_name`.
3. Create an event-scoped custom dimension named `Tour field filled` with event parameter `filled`.
4. Leave the other listed parameters unregistered until you need them in a report. Do not change the property ID.

## Test with Google Tag Assistant

1. Open [Google Tag Assistant](https://tagassistant.google.com/) and connect `https://montessoriskyeview.com`.
2. Confirm two Google tags are present: the existing GA4/Ads tag with destinations `G-PY0XJZNFX5` and `AW-16665018583`, and `AW-17350740316`.
3. Confirm the landing page sends one `page_view`.
4. Click an in-site route and confirm one additional `page_view`.
5. Click email, phone, and enrollment and confirm one `conversion` each, with the labels above.
6. Submit a tour request and confirm one conversion with `AW-17350740316/DL7BCNCnuNkdENySvdFA` after the confirmation view appears. A visit to `/tour` alone should not send that conversion.
7. Repeat after Accept and after Essential Only. Advertising storage should follow the banner. The page should still function if the tag is blocked.

Preview hosts and localhost should show no Google tag download.

## Avoid duplicate tags and conversions

- Keep one `gtag.js` script per installation, with ids `msv-google-tag-G-PY0XJZNFX5` and `msv-google-tag-AW-17350740316`.
- Do not paste a second Google tag snippet into `public/index.html`, a React component, or Netlify.
- Do not recreate `dataLayer` or `gtag` for a later tag.
- Do not load Tag Manager and `gtag.js` as two owners of the same GA4 or Ads destination.
- Do not set `send_page_view: true` while the HTML bootstrap and `AnalyticsRouteTracker` also send `page_view`.
- Do not fire conversions from `useEffect` without an `onceKey`. React 18 Strict Mode runs effects twice in development.
- Keep `__msvGoogleTagScheduled` and `__msvLandingPageViewQueued` in both bootstraps.
- After any destination change, run:

```bash
node scripts/validate-analytics.js
npm run test:analytics
```
