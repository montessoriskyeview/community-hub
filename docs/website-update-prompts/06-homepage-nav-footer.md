# Prompt 06 — Homepage, navigation, and footer

You are editing `/Users/gavin/code/community-hub`. Wave 1 has created `src/config/publicCopy.ts`. Import banner, contribution, area, privacy sentence, and tax sentence from it.

Read `docs/website-update-prompt.md`. Audience: a homeschool mom landing cold on her phone. In five seconds she must see what this is, who it serves, the general area, the monthly cost, the contribution expectation, who Hannah is, and one next step. Voice is Hannah’s, mom to mom.

You do not add routes in `src/App.tsx`. Link to `/tour` and `/teach` even if the integrator has not mounted them yet.

## Own only these files

- `src/views/Home.tsx`
- `src/components/appBar/AppBar.tsx`
- `src/components/appBar/DrawerContent.tsx`
- `src/i18n/site/navigation.ts`
- `src/components/shared/GlobalFooter.tsx`
- `src/components/shared/MobileHeroCTA.tsx`
- `src/__tests__/MobileHeroCTA.mobile.test.tsx`
- `src/__tests__/App.mobile.test.tsx` only if a test you break lives there; do not rewrite unrelated cases
- `src/views/FAQ.tsx`
- `src/views/Teachers.tsx`
- `src/i18n/entities/teachers.ts`
- `src/i18n/pages/teachers.ts`
- `src/views/FamilyBusinessPartners.tsx`
- `src/components/family-business-partners/**`
- `src/config/sponsorProgram.ts`
- `src/data/sponsors.ts`
- `src/i18n/pages/familyBusinessPartners.ts`
- `src/__tests__/FamilyBusinessPartners.test.tsx`
- `src/__tests__/FamilyBusinessPartners.layout.test.tsx`
- `src/components/shared/ConsentBanner.tsx` only if the sticky bar would cover it

## Do not touch

`src/App.tsx`, schedule views, registration, `src/utils/seo.ts`, `public/index.html`, `src/config/publicCopy.ts`, `src/config/donationPolicy.ts`, teach implementation, tour implementation, `src/utils/analytics.ts`.

## Mobile header

Logo and name on the left, menu on the right. Menu: Programs, Schedule & Contribution, Teach With Us, Meet Hannah, FAQ, and a Book a Tour button. Book a Tour goes to `/tour`. Teach With Us goes to `/teach`.

## Hero

Use a real campus photo already in the repo only if children are not identifiable. Otherwise do not add a photo of children. Do not download photos.

Copy:

> **Montessori homeschool co-op in Skye Canyon**
> Preschool-aged through 8th grade · Openings at every age · Northwest Las Vegas (89149)
>
> A small, in-person learning community where homeschool moms teach, children learn hands-on and outdoors, and families grow together. Bring your kids, share your gifts, and let us coordinate the schedule.
>
> [Book a tour] [Teach with us]

Trust bar: Small mixed-age community · Director Hannah Olsen, mother of four · Contribution always required — teaching time counts, or $25/hour in lieu · Exact address shared with tour families for privacy.

Three doors: Join as a family / Teach as a mom / Visit first.

## Homepage order

Hero → Is this your family? → A day at Skye View → Programs by age → Donation and contribution table → Meet Hannah → Teach invitation → Top FAQ → Tour and contact.

Skip testimonials. Do not add a testimonial section, a “stories coming soon” block, or invented quotes.

“Is this your family?” uses only locked facts: you homeschool in Nevada, you can contribute 20 hours a semester or the buyout, preschool-aged through 8th grade, and a tour is the next step.

The donation table imports the three public rows from `publicCopy` (part-time $750, full-time $1,100, flexible / talk with Hannah) and the contribution sentence. Do not publish $400, discounts, lunch, year-round rates, or Venmo.

Farm Animal Time, Community Giveaway, and Spanish sit below the co-op story, one sentence each, not in the main nav:

- Farm Animal Time: hands-on time with farm animals as part of campus life.
- Community Giveaway: a community sharing program through Skye View; ask Hannah for current details.
- Spanish: Spanish enrichment is part of the learning experience; ask Hannah how it fits each age band.

No PTA anywhere. Delete stale public dates if they appear on the homepage: fall registration, summer camp, September 1, September 3. Do not publish a calendar.

## Sticky bar

`src/components/shared/MobileHeroCTA.tsx`: two buttons only, Book a tour and Call/text Hannah. Remove the sponsor/membership chevron. It must not cover the form or the last line of content. Track call/text taps with the existing analytics helpers. Do not edit `src/utils/analytics.ts`. Minimum touch target 44px.

## Footer

Remove duplicate registration/membership links. Keep a link to `/registration`. Move the nondiscrimination policy to a footer text link (page already exists). Remove empty Family Business Partner tiers. Sponsor presence is one footer line, not a tier page: `Interested in supporting Montessori Skye View? Email Hannah at nwlvmontessori@gmail.com.`

## Hannah and Ally

Hannah stays Director, mother of four. Do not invent credentials. In `src/i18n/entities/teachers.ts`, Ally’s bio contains a literal `/n`. Fix that to a paragraph break. Correct which photo is hers if the current image assignment is wrong based on the file and surrounding comments. Do not add training claims for Ally or any guide.

## FAQ

Top questions use locked facts only. Contribution copy comes from `publicCopy`, including the $500 per-family buyout. Remove lunch prices. Add a Book a Tour path. Include the privacy sentence wherever location is mentioned. Do not claim licensed, accredited, daycare, school, or tax-deductible.

## Name

Montessori Skye View. Remove Community Hub, Homeschool Pod, Learning Center, and Co-op as the organization name in files you own.

## Return

Files changed, photo decision for the hero, Ally photo/typo result, analytics event name for call/text, and tests you ran.
