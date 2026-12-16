# Prompt 03 — Schedule, contribution, and public prices

You are editing `/Users/gavin/code/community-hub`. Wave 1 has already created `src/config/publicCopy.ts`. Render banner, schedule rows, donation amounts, contribution, worked examples, the Hannah questions line, flexible hours, and the tax sentence by importing that module. Do not hard-code those strings again.

Read `docs/website-update-prompt.md`. Audience is a homeschool mom on her phone. Voice is Hannah’s, mom to mom.

## Own only these files

- `src/views/Schedule/**`
- `src/i18n/pages/schedule.ts`
- `src/views/Registration.tsx`
- `src/i18n/pages/registration.ts`
- `src/views/Enrollments.tsx`
- `src/i18n/pages/enrollments.ts`
- `src/i18n/entities/enrollments.ts`
- `src/views/Donations.tsx`
- `src/i18n/pages/donations.ts`
- `src/__tests__/Donations.test.tsx`
- `src/components/shared/PricingDisplay.tsx` if it still renders a removed amount
- `src/views/FarmAnimalTime.tsx`
- `src/i18n/pages/farmAnimalTime.ts`
- `src/views/Giveaway.tsx`
- `src/i18n/pages/giveaway.ts`
- Schedule tests under `src/views/Schedule/__tests__/`

## Do not touch

`src/App.tsx` (the integrator adds redirects), `src/views/Home.tsx`, nav, footer, teach, tour, `src/config/donationPolicy.ts`, `src/config/publicCopy.ts`, `src/utils/seo.ts`, `src/utils/analytics.ts`.

## Schedule table

The only public schedules:

| | Part-time | Full-time | Flexible |
|---|---|---|---|
| Schedule | Mon–Thu, 9:00–1:00 | Mon–Fri, 8:00–4:00 | Other hours by arrangement with Hannah |
| Donation | $750 per child/month | $1,100 per child/month | Talk with Hannah |
| Contribution | Same rule in every column | Same | Same |
| Best for | Core learning and family afternoons | Extended day / working families | Families who need other hours |

Contribution, on the table and anywhere this page states the rule:

> Every family contributes 20 hours per semester (September–May) in approved ways — teaching time counts hour for hour — or $25/hour in lieu ($500 per family per semester if fully bought out).

Show the worked examples before any discount. Then the Hannah questions line. Then the flexible-hours line. Both lines are in `publicCopy`.

## Remove from these public pages

- `$400` early membership and the `$500` after-August-31 amount
- Sibling or military discount math
- Lunch price and the `$3` or `$5` meal figures
- Year-round rates `$850` and `$587.50`
- Materials fees, Venmo handle, due dates, proration
- “2026 Fall registration — Starting September 3rd”
- “Summer camp 2026 — Currently Open”
- Every first-day date (September 1 and September 3)
- The 2025–2026 calendar link. Do not publish a replacement calendar.
- Farm drop-in prices, giveaway ID rules, and any Spanish schedule

Farm Animal Time, Community Giveaway, and Spanish stay available as pages if they already exist, but public copy is one sentence each:

- Farm Animal Time: hands-on time with farm animals as part of campus life.
- Community Giveaway: a community sharing program through Skye View; ask Hannah for current details.
- Spanish: Spanish enrichment is part of the learning experience; ask Hannah how it fits each age band.

## Ages and name

Preschool-aged through 8th grade. Kindergarten is its own program. Do not write `ages 3–12`, `Pre-K–5th`, or `ages 3–5`. Organization name is Montessori Skye View. “Homeschool co-op” is fine as a description.

Status banner on registration comes from `publicCopy`.

## Google form

`src/i18n/entities/enrollments.ts` (`fall-2026`) links a Google enrollment form titled “Skye View Homeschool Pod Enrollment Application.” That form offers “Part-time (M-TR, 11:30-3:30).” That block is not a public schedule. Remove it from the form if you can edit the form. If you cannot, leave a note for the PR and do not describe 11:30–3:30 on the site. Rename any retained form title to Montessori Skye View. Align grade choices with preschool-aged, kindergarten, through 8th grade. Do not merge that form’s responses with tour emails. Do not remove birthdate, home address, medical, or pickup fields; Hannah reviews whether they stay.

## Tests

Update tests that assert old prices, old schedule options, Venmo, or removed dates.

## Return

Files changed, whether the Google form was editable, any forbidden price still rendered, and test results. Note that `/enrollments` → `/registration` is the integrator’s job in `src/App.tsx`.
