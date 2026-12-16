# Prompt 05 — Teach recruiting page and email on every form

You are editing `/Users/gavin/code/community-hub`. Rebuild `/teach` as a screening-first recruiting page. Do not edit nav or `src/App.tsx`. Wave 3 will add “Teach With Us” to the main nav.

Read `docs/website-update-prompt.md`. Do not invent safety claims. Do not publish the background-check sentence, ratios, CPR, pickup rules, or illness policy.

## Own only these files

- `src/views/Teach/**`
- `src/teach/**` except do not rewrite `src/teach/plain-email.ts` unless a teach-only caller truly cannot import it
- `src/i18n/pages/teach.ts`
- `netlify/functions/teach.ts`
- `src/teach/teach.test.ts` and other teach tests

## Do not touch

`src/App.tsx`, `src/i18n/site/navigation.ts`, home, footer, `src/utils/analytics.ts`, `src/config/publicCopy.ts`, `src/config/donationPolicy.ts`, `netlify/functions/plain-email.ts`.

## Public page

The current page (`src/views/Teach/TeachPage.tsx`) is a public slot board. Its hero says class spots “are confirmed when you sign up.” Remove that claim. The public page is the screening pitch plus a short form. The slot board is not the public first step, and it must not show empty slots as instantly confirmed.

Public copy, use these sentences:

- Headline: `Teach with us, mama — bring your kids.`
- Substitute rotation, we coordinate the schedule, curriculum provided or your own with director approval.
- `Flexible half-hour (30-minute) blocks.` Never write `1/2-hour`.
- `Substitute moms enroll their own children too — part-time enrollment is fine — so your kids learn alongside the children you teach.`
- Preferred professional or homeschool teaching experience.
- Teaching time counts toward the family contribution. Paid or drop-off opportunities are possibilities only, discussed with Hannah, never guaranteed.
- Reply promise: `Tell us you're interested and Hannah will reply within 48 hours to schedule a short screening chat. Already screened and a next-day teaching need comes up? We'll reach out within 24 hours.`

Screening form fields: name, phone, email, experience, ages they would teach, availability.

## Email is required on every teach form

The existing confirm dialog only asks for a name and submits `email: ''`. `saveTeachEmail` / `loadTeachEmail` in `src/teach/browser.ts` (`msv-teach-email`) are unused. The director note from `directorSignupMessage` in `src/teach/notice.ts` is `Sign up confirmed/requested - {name} - {slots}` and has no way to contact her.

Fix every teach form, including that confirm dialog and the screening form:

- Email is required and validated.
- Save it with `saveTeachEmail` and prefill from `loadTeachEmail` on the next visit, same pattern as the name.
- Send the real address on submit. The Netlify Blobs signup record stores that address, not `identityForName`.
- The director email body includes her name and email. Local storage is only on her phone. The email is how Hannah and Gavin reach her.
- If the director email fails, keep the signup (this is already the behavior) and still retain the address on the stored record.

## Categories

Add a Middle School category. Change the preschool activity description from “Ages 3–5” to “Preschool-aged.” Keep kindergarten as its own category. Keep half-hour blocks.

## Analytics

Track teach-form submits with the existing analytics helpers. Do not edit `src/utils/analytics.ts`. Do not add a vendor. Export the event name.

## Tests

Update `src/teach/teach.test.ts` so email is required, stored on the signup record, and included in the director email. Cover the screening form’s required email.

## Return

Files changed, the page export path, the nav label `Teach With Us`, the analytics event name, and test results. Confirm the public hero no longer says spots are confirmed when you sign up.
