# Montessori Skye View — analytics implementation

You are implementing an already-decided analytics plan in this Create React App repo (React 18, `react-scripts` 5, React Router 6, Netlify). The audit is done. Do the work below. Do not reopen the architecture.

Site: https://montessoriskyeview.com
Cost constraint: $0 recurring. No new analytics vendor, no Google Tag Manager, no new npm dependency.

## Fix this before anything else

The GA4 property is `G-0FTM2V6DK7`. Google Ads is `AW-16665018583`. They share one `https://www.googletagmanager.com/gtag/js?id=G-0FTM2V6DK7` download. Ads is a second `gtag('config', ...)`, not a second file.

`GTM-KM6MTHBR` is not the GA4 property. If that string is in `public/index.html`, `src/utils/googleTag.ts`, `src/utils/performance.ts`, tests, scripts, or docs, replace it with `G-0FTM2V6DK7` and keep the loader on `gtag/js`, not `gtm.js`. Do not add a Tag Manager container. Do not enable the commented-out property `G-EW5S4BY15P`.

Leave the unused slot label `AW-16665018583/J6ldCMiWifQaENeBwIo-` unused.

## Already implemented — keep it

Landing `page_view` already records how the visit arrived. `collectAcquisition` in `src/utils/googleTag.ts` and the matching script in `public/index.html` attach:

- `utm_source`, `utm_medium`, `utm_campaign` when present on the landing URL
- `referrer_host` (hostname only)
- `ai_source` for a known answer engine, from `utm_source` or the referrer host
- `page_referrer` set to `https://{host}/` on the landing hit only

An AI referrer with no `utm_source` also does `gtag('set', { campaign_source, campaign_medium: 'ai' })`. A real UTM campaign is not overwritten. The snapshot is stored in `sessionStorage` key `msv_acquisition` and merged into later SPA `page_view` events. Referrer paths and queries are never sent (they can contain a prompt). Values containing `@` are dropped.

Do not remove this. Keep `public/index.html` and `src/utils/googleTag.ts` in sync, including `AI_REFERRER_RULES` and `AI_UTM_SOURCES`.

GA4 already reads UTMs from `page_location`. `send_page_view` stays `false` on both configs. `AnalyticsRouteTracker` still skips the first view when the HTML bootstrap queued it, and sends one `page_view` on later pathname or search changes.

## Decisions

Consent, for this Las Vegas parent audience:

- Persist a real choice. Today `ConsentBanner` treats `{ analytics: false, ads: false, marketing: false }` as “no choice,” so Essential Only comes back every page. Store `decided: true` in `localStorage` key `consent_state`. Show the banner only when `decided` is absent.
- Default `analytics_storage` to `granted`. Essential Only and a custom save can still deny it.
- Default `ad_storage`, `ad_user_data`, and `ad_personalization` to `denied` until Accept (or a custom save) grants them.
- Apply the same defaults in both `public/index.html` and `src/utils/googleTag.ts`, before `gtag('config', ...)`, and before the landing `page_view`.
- `src/utils/performance.ts` `applyAnalyticsConsent` currently sends only `analytics_storage` on startup. Send all four consent fields, matching the stored choice.
- Add one sentence to `src/config/privacyPolicy.ts`: the site uses Google Analytics to understand which pages families use and how they found the co-op, and advertising cookies stay off until accepted. Do not use the words tuition, payment, fee, billing, pricing, or refund. Do not say the organization sells information.

Measurement:

- Load the tag only on `montessoriskyeview.com` and `www.montessoriskyeview.com`. Local hosts stay off. Netlify preview and branch hostnames stay off. Update both the HTML host check and `isAnalyticsHost` in `src/utils/googleTag.ts`.
- Phone, email, and enrollment clicks keep their existing Ads labels and also send a GA4 event.
- `tour_submit` and teacher screening stay the only lead events. Do not also fire `generate_lead` for the same success. Do not rename `tour_submit` or `teach_form_submit`.
- Book a Tour clicks are `select_content`, not leads.
- Enrollment clicks are intent, not completed applications. The Google Form does not report completion. Do not name that click `generate_lead`.
- There is no on-site donation checkout. Do not send `purchase`.

## Event taxonomy

One hit per action.

| Action | Event | Parameters | GA4 key event |
| --- | --- | --- | --- |
| Page load and route change | `page_view` | existing page fields, plus stored acquisition | No |
| Tour saved by `/.netlify/functions/tour` | `tour_submit` | `source_page`, `child_count`, `program_interest` | Yes (GA4 Admin, not code) |
| Teacher screening saved | `teach_form_submit` | `form_name: screening` | Yes (GA4 Admin) |
| Teaching hours saved | `teach_form_submit` | `form_name: hours` | No |
| Phone or email click | `contact_click` | `method: phone\|email`, `cta_location` | No |
| Phone click | Ads `conversion` | `send_to: AW-16665018583/mY27CN7niPQaENeBwIo-` | Ads only |
| Email click | Ads `conversion` | `send_to: AW-16665018583/Z8tpCOHniPQaENeBwIo-`, `value: 1.0`, `currency: USD` | Ads only |
| Enrollment click | `select_content` | `content_type: enrollment`, `item_id`, `cta_location` | No |
| Enrollment click | Ads `conversion` | `send_to: AW-16665018583/vFD0CPHVzcgZENeBwIo-` | Ads only |
| Book a tour, and other tracked in-site CTAs | `select_content` | `content_type: cta`, `cta_name`, `cta_location`, `destination` | No |

Never send a name, email address, phone number, message, street address, or referrer path/query.

## Phase 1 — repair the base

1. Restore `G-0FTM2V6DK7` and `gtag/js` everywhere the GTM id was substituted.
2. Host allow-list, as decided above. Keep the homepage delay (`HOME_MIN_DELAY_MS` 3000, then idle) and the pointer/keydown early load. Keep one script tag, id `msv-google-tag`.
3. Consent persistence and the analytics-granted / ads-denied default. Update `src/components/shared/ConsentBanner.tsx`, `src/utils/performance.ts`, `public/index.html`, and `src/utils/googleTag.ts` together.
4. Privacy sentence in `src/config/privacyPolicy.ts` only. That file is the source of truth for the privacy page.
5. One conversion helper. `src/utils/analytics.ts` already has `trackEmailConversion`, `trackPhoneConversion`, and `trackEnrollmentConversion`. `PhoneContact`, `EmailContact`, and `EnrollmentButton` each duplicate the Ads label. Route those components through the helpers. Add `contact_click` there too, with `method` and `cta_location`.

`EmailContact`, `EnrollmentButton`, `EnrollmentButtons`, and `ContactInfo` are not mounted by any route. Do not stop at fixing those components.

## Phase 2 — conversions that are actually on the page

Enrollment. The live controls are:

- `src/views/Registration.tsx`: same-tab link to the Google Form from `getNextActiveEnrollmentPeriod()`.
- `src/views/Enrollments.tsx`: new-tab link on the open slot.

On both, send `select_content` and the enrollment Ads label once per click. `item_id` is the period id (`fall-2026` today). Registration navigates away in the same tab, so the hit must use beacon transport or the link must open in a new tab. A click handler alone will be lost on unload. Do not fire on a disabled slot.

Phone and email. Send `contact_click` plus the existing Ads label from every real `tel:` and `mailto:`:

- `PhoneContact` (home, contact, mobile bar)
- `EmailAddress` (home, contact, privacy, tour, footer, family-business page). This component has no handler today.
- Footer dialog buttons in `src/components/shared/GlobalFooter.tsx` (raw `href`s, untracked)
- Privacy phone link in `src/views/Privacy.tsx`
- Tour confirmation and SMTP-failure phone links in `src/views/Tour/TourPage.tsx`

Pass a `cta_location` string (`home`, `contact`, `footer`, `privacy`, `tour`, `mobile_bar`, `family_business`). Do not put the address or the number in the payload.

Leave these success paths alone. They already fire only after the server accepts the submit:

- `src/views/Tour/TourPage.tsx` `tour_submit`
- `src/views/Teach/TeachScreeningForm.tsx` `teach_form_submit` / `screening`
- `src/views/Teach/TeachBoard.tsx` `teach_form_submit` / `hours`

Do not track `/review` iframe completion, parent/staff Google Forms, chess, giveaway, or farm-animal pages. Those completions are not visible to this origin.

Book a Tour. `FormActionButton` is the shared control (header, footer, drawer, home, schedule, FAQ, contact, registration, mobile bar). Add an optional `ctaLocation` prop and send `select_content` with `cta_name: book_tour` and `destination: /tour`. Homepage buttons that are not `FormActionButton` but go to `/tour` get the same event with their own location (`home_hero`, `home_fit`, `home_contact`). Schedule and FAQ can pass `schedule` and `faq`.

## Phase 3 — only if Phase 2 is done

- `?p=` links: `src/hooks/useQueryParams.ts` replaces `/?p=contact` with `/contact`, but the queued landing view keeps the `?p=` URL because `AnalyticsRouteTracker` only patches `page_title` on the first view. Update the queued `page_location` and `page_path` when that redirect happens, or send the replaced URL as the one landing view.
- Optional `form_start` once per view on the first focus of the tour form and the screening form. Not a key event.
- Optional: when a blog article title arrives after the landing hit is built, update the queued `page_title` if the library has not processed it yet.

## Phase 4 — do not trade away hits

- Confirm in the HTML and in `loadGoogleTagScript` that the page inserts one `gtag/js?id=G-0FTM2V6DK7`. Extra requests that Google makes after the Ads config are expected. Do not remove the Ads config to chase them.
- Keep the homepage delay.
- Optional: `trackWebVitals` in `src/utils/performance.ts` emits a `web_vitals` event on every layout-shift update, with Universal Analytics parameter names. Send one final sample per metric, or remove the calls. Do not do this before Phase 2.

## Tests

Extend the existing Jest suites. Do not add a dependency.

- `src/__tests__/utils/google-tag.test.ts`
- `src/__tests__/utils/google-tag-bootstrap.test.ts` (executes the production script from `public/index.html`)
- `src/__tests__/utils/analytics-html-content.test.ts`
- `src/__tests__/utils/analytics-route-tracker.test.tsx`
- Conversion tests under `src/__tests__/utils/conversion-tracking.test.ts`

Cover:

- Production script and `googleTag.ts` still configure `G-0FTM2V6DK7` and `AW-16665018583`, one `gtag/js` URL, `send_page_view: false`.
- `isAnalyticsHost('deploy-preview-1.netlify.app')` is false. `montessoriskyeview.com` and `www.montessoriskyeview.com` are true. Local hosts stay false.
- Default consent is analytics granted, ads denied, and that command is queued before config and before `page_view`.
- Essential Only sets `decided` and does not show the banner on the next read.
- A ChatGPT referrer still produces `ai_source: chatgpt` and does not contain the prompt. A `utm_source=newsletter` visit is not overwritten.
- Registration and Enrollments each emit one enrollment `select_content` and one Ads conversion.
- `EmailAddress` and the footer phone button emit `contact_click` and the matching Ads label.
- Invalid tour submit and a rejected tour request still emit no `tour_submit`.

Run:

```bash
npm test -- --watchAll=false --testPathPattern='(google-tag|analytics-route-tracker|analytics-html|analytics-environment|analytics-simple|conversion-tracking)'
```

## Verify in the browser

Localhost does not load the tag. Check a production build only on a host that is allow-listed, or temporarily point the allow-list at a preview host you will discard.

- Tag Assistant: one Google tag, destination `G-0FTM2V6DK7`, Ads destination `AW-16665018583`. Consent default matches this prompt. One `page_view` on first load.
- DebugView: route change adds one `page_view`. Tour validation failure adds nothing. A successful tour adds one `tour_submit` with count and program, and no name or email.
- Phone, email, and enrollment: one GA4 event and one Ads `conversion` with the label above. Registration’s hit is sent before the document unloads.
- A `*.netlify.app` host shows no `gtag/js` request.

GA4 Admin, after deploy: mark `tour_submit`, and `teach_form_submit` where `form_name` is `screening`, as key events. Register `ai_source` as a custom dimension if you want it in standard reports. Medium `ai` already appears in Traffic acquisition for untagged AI referrers.

## Out of scope

- New vendors, Tag Manager, or a second GA4 property
- `purchase`, donation checkout, or renaming donation language
- Counting Book a Tour, phone, email, or enrollment clicks as `generate_lead`
- Tracking Google Form or review-iframe completion
- Removing the Ads config to shrink the tag
