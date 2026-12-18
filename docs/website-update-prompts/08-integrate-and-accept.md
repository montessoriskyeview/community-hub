# Prompt 08 — Integrate routes and run acceptance

You are editing `/Users/gavin/code/community-hub`. Waves 1 and 2 have finished. You are the only agent who edits `src/App.tsx`. Wire their work and then check the acceptance list. Do not redesign pages they already built.

Read `docs/website-update-prompt.md` and the return notes from the other prompts if they are in the conversation.

## Own

- `src/App.tsx`
- Route redirects that can only live there
- Small import fixes when a page now imports `publicCopy` and a type broke
- Do not rewrite `publicCopy`, the tour form, or the teach form unless a wire-up cannot compile without a one-line export fix. Report larger gaps instead of reimplementing them.

## Wire

- Mount the tour page at `/tour`.
- Redirect `/book-a-tour` to `/tour`.
- Redirect `/enrollments` to `/registration`.
- SEO titles in the `SEOUpdater` switch use Montessori Skye View, not Community Hub. Schedule title is “Schedule & Contribution”, not “Donate”. Teach title matches the recruiting page. Add `/tour` to that switch. Import title strings from `src/i18n/seo/routes.ts` or `publicCopy` when those exports exist.
- Main nav already links Programs, Schedule & Contribution, Teach With Us, Meet Hannah, FAQ, and Book a Tour. If a label is missing because Wave 2 could not edit `App.tsx`, add it.
- Tour leads stay in email only. Do not add a lead database or status funnel. Do not add a CMS.

## Analytics

Confirm tour submits, teach-form submits, and call/text taps call the existing Google Analytics `G-0FTM2V6DK7` and Google Ads `AW-16665018583` path. Do not add a vendor. Do not put a street address or coordinates in events.

## Acceptance grep

Search the repo and fix only leftovers in files that are clearly unfinished wiring. Report anything that would require rewriting another agent’s page.

Must be true:

- No street address, map pin, `geo.position`, `ICBM`, latitude, or longitude on public pages. Privacy sentence is present where location is mentioned.
- Banner matches the locked sentence in `publicCopy`. No fall-registration, summer-camp, or September start dates. No public calendar.
- One age range: preschool-aged through 8th grade. Kindergarten called out. Middle school through 8th. No `ages 3–12`, no `ageRange: '3-11 years'`.
- One name: Montessori Skye View. One phone: `(760) 534-0671`. One email: `nwlvmontessori@gmail.com`. No `info@skyviewlearning.com`. No `skyviewlearning.com`.
- Schedule table shows only `$750`, `$1,100`, and flexible. Contribution copy includes the `$500` per-family buyout. `$400`, discount math, lunch prices, `$850`, `$587.50`, and Venmo are not on public pages.
- `/tour` emails Hannah and Gavin, confirms to the parent with the 2-business-day sentence, and never includes the address. SMTP failure shows phone and email.
- `/teach` is a screening-first page. Every teach form requires email, saves it in local storage, stores it on the signup record, and includes it in the director email.
- No testimonial block. No empty sponsor tiers. Farm, giveaway, and Spanish are one sentence each, below the co-op story.
- Mobile nav and the two-button sticky bar work.
- No new identifiable photos of children. No background-check, ratio, CPR, pickup, or illness policy copy.
- The Google form note, if the form could not be edited, is written for the PR. The site does not describe 11:30–3:30.

## Tests

Run the unit tests that cover copy, donations, schedule, mobile CTA, and teach email. Report failures with the file that owns the assertion. Do not weaken a test to hide a missing locked string.

## Return

Routes added, redirects, acceptance checklist with pass/fail per line, and test results.
