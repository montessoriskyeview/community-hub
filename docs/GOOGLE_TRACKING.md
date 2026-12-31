# Google tracking

This site uses one Google tag installation for GA4 and Google Ads. Destination IDs, conversion labels, and optional Tag Manager containers live in `src/lib/tracking/config.ts`.

The production page still queues consent, destination config, and the landing `page_view` in `public/index.html` so a fast visit is recorded before React hydrates. `src/lib/tracking/googleTag.ts` is the same sequence for the React fallback. Those two copies must stay aligned.

## Current destinations

| Product | ID | Role |
| --- | --- | --- |
| GA4 | `G-PY0XJZNFX5` | Live analytics property |
| Google Ads | `AW-16665018583` | Primary Ads account. Owns the current conversion labels |
| Google Ads | `AW-17350740316` | Additional Ads destination on the same tag. No conversion labels yet |
| GA4 | `G-EW5S4BY15P` | Unused. Do not add it as a second property |
| Tag Manager | none | Supported in config, not installed |

Conversion labels:

| Action | `send_to` |
| --- | --- |
| Email click | `AW-16665018583/Z8tpCOHniPQaENeBwIo-` |
| Phone click | `AW-16665018583/mY27CN7niPQaENeBwIo-` |
| Enrollment click | `AW-16665018583/vFD0CPHVzcgZENeBwIo-` |

The retired slot label `AW-16665018583/J6ldCMiWifQaENeBwIo-` stays unused.

`AW-17350740316` is configured as a destination only. Its `gtag('config')` uses `send_page_view: false`, matching the other destinations. The site still sends one explicit `page_view` without `send_to`, so that hit is available to every configured destination, including this Ads account. Existing email, phone, and enrollment conversions still send to `AW-16665018583/...` labels. They are not copied to the new account. To record conversions in `AW-17350740316`, create conversion actions in that Google Ads account and supply the full `AW-17350740316/...` labels.

## How initialization works

1. On `montessoriskyeview.com` and `www.montessoriskyeview.com`, `public/index.html` installs the `gtag` stub, sets Consent Mode defaults, applies any saved `consent_state`, configures every live destination with `send_page_view: false`, and queues one landing `page_view`.
2. The homepage waits 3 seconds after load, then an idle slot, before downloading `gtag.js`. Other entry routes wait only for idle. A click or keypress starts the download immediately.
3. One file is downloaded: `https://www.googletagmanager.com/gtag/js?id=G-PY0XJZNFX5`. Each Ads account is another `gtag('config')`, not a second script.
4. React calls `scheduleSharedGoogleTag()` as a fallback. `__msvGoogleTagScheduled` makes a second call a no-op, including when the HTML bootstrap already ran.
5. `AnalyticsRouteTracker` skips the first SPA view when the landing hit is already queued, then sends one `page_view` per later path or search change.

Localhost, Netlify previews, tests, and development builds do not download the tag.

## Consent

Consent Mode is the existing gate:

- Default: analytics storage granted; ad storage, ad user data, and ad personalization denied
- Saved choices in `localStorage` key `consent_state`
- `ConsentBanner` updates those four fields through `updateConsent`

Tracking functions still queue commands when the library has not loaded. Google decides what to store from the current consent state. Do not add a second consent check that drops Ads conversions while advertising storage is denied; that would change the current conversion behavior.

## Application API

Components can keep using the existing helpers in `src/utils/analytics.ts`:

- `trackEmailConversion`
- `trackPhoneConversion`
- `trackEnrollmentSelect`
- `trackEvent`
- `trackPageView`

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

- `initializeGoogleTracking()` starts the shared tag on a public production host.
- `trackPageView()` sends a GA4 page view with the current acquisition fields.
- `trackCustomEvent(name, params)` sends a GA4 event.
- `trackConversion('email' | 'phone' | 'enrollment')` sends the configured Ads conversion.
- `sendEventToDestinations(name, destinations, params)` sends one event to specific destination IDs.

Call conversion helpers from click or submit handlers. Do not call them during render. Pass `onceKey` only when a conversion must fire once for the page lifetime, such as a confirmation view. Click helpers omit `onceKey` so a second click still records a second conversion.

## Add a Google Ads destination

Use a real `AW-` ID from the Ads account. Do not invent one.

1. Add the account to `GOOGLE_ADS_DESTINATIONS` in `src/lib/tracking/config.ts`:

```ts
export const GOOGLE_ADS_DESTINATIONS = [
  { id: 'AW-16665018583', sendPageView: false },
  { id: 'AW-XXXXXXXXXX', sendPageView: false },
];
```

2. Add the same `gtag('config', 'AW-XXXXXXXXXX', { send_page_view: false })` call to the production bootstrap in `public/index.html`, after the existing Ads config.
3. Keep a single `gtag.js` download. Do not add `gtag/js?id=AW-XXXXXXXXXX`.
4. Point new conversion labels at the account that owns them.
5. Run `node scripts/validate-analytics.js` and the analytics tests.

## Add a Google Analytics destination

1. Add the property to `GOOGLE_ANALYTICS_DESTINATIONS` in `src/lib/tracking/config.ts`:

```ts
export const GOOGLE_ANALYTICS_DESTINATIONS = [
  { id: 'G-PY0XJZNFX5', sendPageView: false, anonymizeIp: true },
  { id: 'G-XXXXXXXXXX', sendPageView: false, anonymizeIp: true },
];
```

2. Add the matching `gtag('config', 'G-XXXXXXXXXX', ...)` call to `public/index.html`.
3. Keep `send_page_view: false` so the landing hit and `AnalyticsRouteTracker` remain the only page views.
4. Leave `G-EW5S4BY15P` unused unless there is an explicit decision to enable it.
5. The loader still downloads one `gtag.js` file, using the first GA4 ID.

## Add a Google Tag Manager container

Tag Manager is supported so a future container can share this `dataLayer`. It is not installed today.

1. Add the container to `GOOGLE_TAG_MANAGER_CONTAINERS`:

```ts
export const GOOGLE_TAG_MANAGER_CONTAINERS = [
  { containerId: 'GTM-XXXXXXX', ownsGoogleTag: true },
];
```

2. Set `ownsGoogleTag: true` only when GTM will configure GA4 and Ads. The site then skips the `gtag.js` download so destinations are not initialized twice.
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
  tour: { name: 'tour', sendTo: 'AW-XXXXXXXXXX/LABEL' },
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

## Test with Google Tag Assistant

1. Open [Google Tag Assistant](https://tagassistant.google.com/) and connect `https://montessoriskyeview.com`.
2. Confirm one Google tag is present, with destinations `G-PY0XJZNFX5`, `AW-16665018583`, and `AW-17350740316`.
3. Confirm the landing page sends one `page_view`.
4. Click an in-site route and confirm one additional `page_view`.
5. Click email, phone, and enrollment and confirm one `conversion` each, with the labels above. Those conversions still target `AW-16665018583` until labels for `AW-17350740316` are supplied.
6. Repeat after Accept and after Essential Only. Advertising storage should follow the banner. The page should still function if the tag is blocked.

Preview hosts and localhost should show no Google tag download.

## Avoid duplicate tags and conversions

- Keep one `gtag.js` script with id `msv-google-tag`.
- Do not paste a second Google tag snippet into `public/index.html`, a React component, or Netlify.
- Do not load Tag Manager and `gtag.js` as two owners of the same GA4 or Ads destination.
- Do not set `send_page_view: true` while the HTML bootstrap and `AnalyticsRouteTracker` also send `page_view`.
- Do not fire conversions from `useEffect` without an `onceKey`. React 18 Strict Mode runs effects twice in development.
- Keep `__msvGoogleTagScheduled` and `__msvLandingPageViewQueued` in both bootstraps.
- After any destination change, run:

```bash
node scripts/validate-analytics.js
npm run test:analytics
```
