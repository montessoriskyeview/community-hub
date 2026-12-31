# Handoff: support multiple Google tags

This document is for the next engineer or agent. The current tracking infrastructure assumes one Google tag loader. The site now needs the option to install more than one Google tag. In this case, that is required: `AW-17350740316` should be its own Google tag, not only a second destination on the existing tag.

Do not paste the raw Google Ads snippet into `public/index.html`. Extend the centralized loader so a second tag can be installed without duplicating `dataLayer`, consent, page views, or conversions.

## Goal

Update the tracking infrastructure so it can load and configure multiple Google tags when needed.

For the current request:

1. Keep the existing shared tag for GA4 `G-PY0XJZNFX5` and Google Ads `AW-16665018583`.
2. Add a second Google tag for Google Ads `AW-17350740316`.
3. Keep one `dataLayer` and one `gtag` function.
4. Keep Consent Mode, host gating, idle loading, and the landing `page_view` behavior.
5. Keep the tour lead conversion on successful submit, not on `/tour` page load.

## Current state

The site is a React SPA on Netlify. Tracking is centralized in `src/lib/tracking/`. Production still bootstraps from `public/index.html` so the landing hit is queued before React hydrates. `src/lib/tracking/googleTag.ts` is the React fallback and must stay aligned with the HTML copy.

### Live IDs

| Product | ID | Current role |
| --- | --- | --- |
| GA4 | `G-PY0XJZNFX5` | Live analytics property |
| Google Ads | `AW-16665018583` | Primary Ads account |
| Google Ads | `AW-17350740316` | Additional Ads destination on the same tag |
| GA4 | `G-EW5S4BY15P` | Unused. Do not enable |
| Tag Manager | none | Supported in config, not installed |

### Conversion labels

| Action | `send_to` | When it fires |
| --- | --- | --- |
| Email click | `AW-16665018583/Z8tpCOHniPQaENeBwIo-` | Email click |
| Phone click | `AW-16665018583/mY27CN7niPQaENeBwIo-` | Phone click |
| Enrollment click | `AW-16665018583/vFD0CPHVzcgZENeBwIo-` | Enrollment click |
| Tour lead | `AW-17350740316/DL7BCNCnuNkdENySvdFA` | After a successful tour request, when the confirmation view appears |

The retired slot label `AW-16665018583/J6ldCMiWifQaENeBwIo-` stays unused.

### How loading works today

1. Only `montessoriskyeview.com` and `www.montessoriskyeview.com` install tracking.
2. `public/index.html` creates `dataLayer` and `gtag`, sets consent defaults, applies saved `consent_state`, then configures every destination with `send_page_view: false`.
3. One landing `page_view` is queued immediately.
4. After idle, or on first click or keypress, the page downloads one script:

   `https://www.googletagmanager.com/gtag/js?id=G-PY0XJZNFX5`

5. Ads accounts are extra `gtag('config')` calls. They are not extra script downloads.
6. `__msvGoogleTagScheduled` prevents a second initialization.
7. `AnalyticsRouteTracker` skips the first SPA view when the landing hit is already queued, then sends one `page_view` per later path or search change.

Localhost, Netlify previews, tests, and development builds do not download the tag.

### Why the current setup is incomplete for this request

Google Ads for `AW-17350740316` asked for a separate tag install:

```html
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-17350740316"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'AW-17350740316');
</script>
```

The current infrastructure cannot do that. It hard-codes one loader ID, and the tests and `scripts/validate-analytics.js` fail if `gtag/js?id=AW-17350740316` appears.

Configuring `AW-17350740316` on the existing tag is valid Google tag practice, but it is not what this Ads account asked for. The next change should make a second loader possible, then use it for this account.

Pasting the snippet as-is would be wrong:

- It would create a second `gtag` setup.
- `gtag('config', 'AW-17350740316')` would use the default automatic page view.
- Consent would not be applied first.
- The HTML bootstrap and React fallback could initialize twice.
- `/tour` visits could be counted as conversions if the event snippet were also pasted into the page head.

## Desired infrastructure

Keep the centralized module. Add first-class support for multiple Google tag loaders.

### Config

In `src/lib/tracking/config.ts`, replace the single-loader assumption with a list of tag installations. Example with placeholder IDs:

```ts
export const GOOGLE_TAG_INSTALLATIONS = [
  {
    loaderId: 'G-XXXXXXXXXX',
    destinations: [
      { id: 'G-XXXXXXXXXX', sendPageView: false, anonymizeIp: true },
      { id: 'AW-XXXXXXXXXX', sendPageView: false },
    ],
  },
  {
    loaderId: 'AW-YYYYYYYYYY',
    destinations: [
      { id: 'AW-YYYYYYYYYY', sendPageView: false },
    ],
  },
];
```

For this site, the live values should be:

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
];
```

Keep `GOOGLE_ANALYTICS_DESTINATIONS` and `GOOGLE_ADS_DESTINATIONS` only if they remain useful derived lists. The loader list is the source of truth for which scripts download.

Each installation needs:

- `loaderId`: the ID used in `https://www.googletagmanager.com/gtag/js?id=...`
- `destinations`: the `gtag('config')` targets owned by that tag
- `sendPageView: false` on every destination, because the site already sends explicit `page_view` events

### Loader behavior

Update both `public/index.html` and `src/lib/tracking/googleTag.ts`.

Required sequence:

1. Create one `dataLayer` and one `gtag` stub.
2. Set consent defaults, then apply saved consent.
3. Call `gtag('js', new Date())` once.
4. Configure every destination from every installation, each once, with `send_page_view: false`.
5. Queue one landing `page_view`.
6. Download one `gtag.js` file per installation, using that installation's `loaderId`.
7. Give each script a stable unique id, for example `msv-google-tag-G-PY0XJZNFX5` and `msv-google-tag-AW-17350740316`.
8. Keep the existing idle delay, homepage delay, and interaction shortcut.
9. Keep `__msvGoogleTagScheduled` so React does not initialize again after the HTML bootstrap.

Do not:

- Paste the raw Ads snippet
- Recreate `dataLayer` or `gtag` for the second tag
- Call `gtag('js')` twice
- Set `send_page_view: true`
- Load Tag Manager
- Enable `G-EW5S4BY15P`
- Fire the tour conversion on `/tour` page load

### Page views and conversions

A `page_view` without `send_to` can be seen by every configured destination. After the second tag exists, keep sending one landing `page_view` and one SPA `page_view` per route change. Do not add a second page-view path for the new tag.

Conversions must keep using `send_to`:

- Existing email, phone, and enrollment conversions stay on `AW-16665018583/...`
- The tour lead conversion stays on `AW-17350740316/DL7BCNCnuNkdENySvdFA`
- `trackTourLeadConversion()` in `src/utils/analytics.ts` already fires from `src/views/Tour/TourPage.tsx` after a successful submit
- There is no separate thank-you URL. The confirmation view stays on `/tour`

If Google Ads for `AW-17350740316` is set to count URL `/tour` as a conversion, change that Ads setting to the event conversion. A `/tour` visit is not a lead.

### Consent

Keep the current Consent Mode behavior:

- Default: analytics storage granted; ad storage, ad user data, and ad personalization denied
- Saved choice in `localStorage` key `consent_state`
- `ConsentBanner` updates all four fields

The second tag must use the same consent state. Do not add a separate consent path for `AW-17350740316`.

## Files to update

| File | Change |
| --- | --- |
| `src/lib/tracking/config.ts` | Add tag installations, including a loader for `AW-17350740316` |
| `src/lib/tracking/googleTag.ts` | Load one script per installation; keep one init |
| `public/index.html` | Mirror the same multi-loader bootstrap |
| `src/lib/tracking/index.ts` | Export the new config if needed |
| `scripts/validate-analytics.js` | Allow the second loader; still forbid duplicate init and GTM |
| `src/__tests__/utils/google-tag.test.ts` | Expect two script downloads when both tags are configured |
| `src/__tests__/utils/google-tag-bootstrap.test.ts` | Same for the HTML bootstrap |
| `src/__tests__/utils/analytics-html-content.test.ts` | Stop treating `gtag/js?id=AW-17350740316` as an error |
| `src/lib/tracking/tracking.test.ts` | Cover the installation list |
| `docs/GOOGLE_TRACKING.md` | Replace the single-loader instructions |

Leave these conversion paths unchanged except for any send-path needed by the new loader:

- `src/utils/analytics.ts`
- `src/views/Tour/TourPage.tsx`
- `src/components/shared/EmailContact.tsx`
- `src/components/shared/PhoneContact.tsx`
- `src/components/shared/EnrollmentButton.tsx`

## Implementation notes

`googleTagLoaderId()` and `googleTagScriptUrl()` currently assume one GA4 loader. Replace those helpers with installation-aware versions.

`loadGoogleTagScript()` currently uses one element id, `msv-google-tag`. Change it so each loader ID can be requested once.

The HTML bootstrap is still required. CRA cannot import the TypeScript config into `public/index.html`, so the HTML copy must be updated by hand and kept in sync.

`scheduleSharedGoogleTag({ ga4Id, adsId })` still accepts test overrides. Keep that path working, and make sure a production call with the primary Ads ID still configures every live installation.

Performance: the homepage currently delays the first tag download. Use the same delay for every tag in an installation set. Do not download the second tag earlier than the first.

## Validation

Run:

```bash
npx tsc --noEmit
node scripts/validate-analytics.js
npm run test:analytics
npm test -- --watchAll=false --testPathPattern='TourPage.test'
npm run build
```

Then confirm in the production HTML:

- `gtag/js?id=G-PY0XJZNFX5` is present once
- `gtag/js?id=AW-17350740316` is present once
- `gtag/js?id=AW-16665018583` is absent
- `gtag('config', 'G-PY0XJZNFX5'` is present once
- `gtag('config', 'AW-16665018583'` is present once
- `gtag('config', 'AW-17350740316'` is present once
- one landing `page_view` is queued
- no GTM container is present

Browser checks on the public host:

1. Tag Assistant shows two Google tags: the existing GA4/Ads tag, and `AW-17350740316`.
2. Homepage and `/tour` each send one `page_view` for the visit or route change.
3. Email, phone, and enrollment still send one conversion each to the `AW-16665018583` labels.
4. Opening `/tour` does not send `AW-17350740316/DL7BCNCnuNkdENySvdFA`.
5. A successful tour request sends that conversion once, after **Tour request received**.
6. Accept and Essential Only still update Consent Mode.
7. Localhost and Netlify previews still download no Google tag.

## Out of scope

- Do not add Tag Manager
- Do not enable `G-EW5S4BY15P`
- Do not change existing conversion labels for `AW-16665018583`
- Do not invent extra conversion labels for `AW-17350740316`
- Do not count `/tour` page views as tour leads
- Do not add a second consent banner or a second `dataLayer`

## Done when

The infrastructure can install more than one Google tag from config, this site loads both `G-PY0XJZNFX5` and `AW-17350740316` as separate tags, existing destinations and conversions still work, and the tour lead conversion fires only after a successful request.
