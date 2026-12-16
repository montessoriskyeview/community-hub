# Prompt 01 — Shared public facts

You are editing `/Users/gavin/code/community-hub`. Create the one shared source for banner, schedule, prices, contribution, and the tax sentence. Pages must not hard-code their own version. You do not rewrite pages in this prompt.

Read `docs/website-update-prompt.md` for the locked facts. Do not invent anything else.

## Own only these files

- `src/config/publicCopy.ts` (create)
- `src/config/donationPolicy.ts`
- A colocated test such as `src/config/publicCopy.test.ts`
- Tests that import `donationPolicy` only if they fail because you removed a public field. Update the assertion. Do not restyle pages.

## Do not touch

`src/App.tsx`, views, i18n page copy, `src/utils/seo.ts`, `public/index.html`, teach files, tour files, `src/utils/analytics.ts`.

## Put this in `publicCopy.ts`

Export constants (names can be clear TypeScript identifiers). Copy the sentences exactly.

- Organization name: `Montessori Skye View`
- Phone: `(760) 534-0671`
- Email: `nwlvmontessori@gmail.com`
- Area: `Private campus in Skye Canyon, Northwest Las Vegas (89149).`
- Privacy sentence: `For our children's privacy and safety, we share our exact campus address with families when we schedule a tour. Reach out to Hannah and she'll take care of you.`
- Tax sentence: `Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.`
- Status banner: `Now welcoming families — openings at all ages, preschool-aged through 8th grade. Families can join midyear. Book a tour to see the campus and meet Hannah.`
- Who is served: preschool-aged through 8th grade. Kindergarten is its own program. Middle school runs through 8th grade. Age bands: Preschool, Kindergarten, Lower Elementary, Upper Elementary, Middle School. No youngest numeric age. No `ages 3–12`, no `ages 3–5`, no `3-11`.
- Schedule rows, the only public schedules:
  - Part-time: Mon–Thu, 9:00–1:00. Donation `$750 per child/month`. Best for core learning and family afternoons.
  - Full-time: Mon–Fri, 8:00–4:00. Donation `$1,100 per child/month`. Best for extended day / working families.
  - Flexible: other hours by arrangement with Hannah. Donation: talk with Hannah. Best for families who need other hours.
- Contribution: `Every family contributes 20 hours per semester (September–May) in approved ways — teaching time counts hour for hour — or $25/hour in lieu ($500 per family per semester if fully bought out).`
- Worked examples, before any discount: one part-time child $750; one full-time child $1,100; two part-time $1,500; two full-time $2,200; one full-time and one part-time $1,850.
- Hannah questions line: `Questions about membership, sibling/military discounts, lunch, or payment details? Hannah will walk through them with you.`
- Flexible hours line: `Need different hours? We have flexible options for parents who need other accommodations — talk with Hannah and we'll see what works for your family.`
- Director: Hannah Olsen, mother of four. No extra credentials.

## `donationPolicy.ts`

Keep this file as the donation-policy module other code already imports, but stop exposing public-forbidden amounts as something pages should render.

Remove from the public surface (delete or stop exporting for UI): `$400` early membership, the `$500` after-August-31 amount, sibling or military discount math, lunch price, the `$3` or `$5` meal figures, year-round rates `$850` and `$587.50`, materials fees, Venmo handle and URL, due dates, and proration. Farm drop-in prices and giveaway ID rules must not be exported for public pages.

Preserve the contribution rule: 20 hours per semester, `$25` per hour, `$500` per family per semester if fully bought out. Point legal status, banner, schedule amounts, and the tax sentence at `publicCopy` so there is one string, not two.

Do not publish a street address, coordinates, or calendar.

## Tests

Assert the banner, the three schedule donations (`$750`, `$1,100`, flexible / talk with Hannah), the contribution sentence including `$500` per family, and the pending tax sentence. Assert the removed amounts and `Venmo` / `@MSVABC` are not on the public export.

## Return

Files changed, the export names later prompts must import, and test results.
