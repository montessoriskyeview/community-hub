# Prompt: Update the Montessori Skye View website

**Current public-copy brief:** `docs/website-msvc-content-brief.md`. When that brief conflicts with this older prompt on voice, homepage structure, FAQ, or teach copy, follow the brief. Privacy, donation-language, and crawler rules in this file still apply.

You are editing the live site in this repo (`montessoriskyeview/community-hub`), a React app hosted on Netlify. Public URL: https://montessoriskyeview.com. Implement the decisions below. Do not invent facts, prices, ages, safety claims, credentials, or schedules that are not written here. Where something is marked **omit**, leave it off the public site.

Audience: a homeschool mom landing cold on her phone from a Facebook group post. In five seconds she must see what this is, who it serves, the general area, the monthly cost, the contribution expectation, who Hannah is, and one next step. Voice is Hannah’s, mom to mom. No paperwork before a tour.

Outreach posts are out of scope. Do not draft or publish them. Site copy must be safe to link from those posts later.

## Hard rules

- Public name is **Montessori Skye View**. Remove Community Hub, Homeschool Pod, Learning Center, and Co-op as the organization name. “Homeschool co-op” is fine as a description.
- One phone everywhere: Hannah, **(760) 534-0671** (`src/components/shared/contactUtils.ts` already has this). One email: **nwlvmontessori@gmail.com**. Remove `info@skyviewlearning.com` and `skyviewlearning.com` from structured data and contact copy.
- Never publish the street address, a map pin, latitude/longitude, a Google Maps query, parking instructions, or arrival instructions. This includes `public/index.html` (`geo.position`, `ICBM`, JSON-LD), `src/components/home/Home.tsx`, schema in `src/utils/seo.ts`, image filenames, alt text, and EXIF. Area-only is allowed: “Private campus in Skye Canyon, Northwest Las Vegas (89149).” ZIP 89149 is allowed. A PostalAddress may contain locality, region, and postal code only — no street, no geo coordinates.
- Wherever location appears, include: “For privacy, we share our exact campus address with families when we schedule a tour. Reach out to Hannah and she'll take care of you.”
- Do not claim licensed, accredited, daycare, school, or tax-deductible. The only tax sentence is: “Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.”
- Do not add a testimonial section, a “stories coming soon” block, or invented quotes.
- Do not add identifiable photos of children. Use existing campus, outdoor, or materials photos only when the children are not identifiable. Do not download new photos.
- Banner, schedule, prices, and the tax sentence must come from one shared source. Pages must not hard-code their own version.
- Update tests that assert old map coordinates, old names, old prices, or old schedule options.

## Locked facts and copy

Status banner, homepage and registration:

> Now welcoming families — openings at all ages, preschool-aged through 8th grade. Families can join midyear. Book a tour to see the campus and meet Hannah.

Who is served: preschool-aged through 8th grade. No youngest age is set; say “preschool-aged,” not “ages 3–12” or “ages 3–5.” Kindergarten is its own program. Middle school runs through 8th grade. Age bands: Preschool, Kindergarten, Lower Elementary, Upper Elementary, Middle School. Remove Pre-K–5th and “ages 3–12” everywhere, including teach categories and SEO (`ageRange: '3-11 years'` is wrong).

Delete stale public dates: “2026 Fall registration — Starting September 3rd,” “Summer camp 2026 — Currently Open,” and every first-day date (September 1 and September 3). Take the 2025–2026 calendar link down. Do not publish a replacement calendar.

Schedule table (the only public schedules):

| | Part-time | Full-time | Flexible |
|---|---|---|---|
| Schedule | Mon–Thu, 9:00–1:00 | Mon–Fri, 8:00–4:00 | Other hours by arrangement with Hannah |
| Donation | $750 per child/month | $1,100 per child/month | Talk with Hannah |
| Contribution | Same rule in every column (below) | Same | Same |
| Best for | Core learning and family afternoons | Extended day / working families | Families who need other hours |

Contribution, including on the trust bar:

> Every family contributes 20 hours per semester (September–May) in approved ways — teaching time counts hour for hour — or $25/hour in lieu ($500 per family per semester if fully bought out).

Worked examples, before any discount: one part-time child $750; one full-time child $1,100; two part-time $1,500; two full-time $2,200; one full-time and one part-time $1,850.

Route everything else to Hannah. Do not publish $400 early membership, the $500 after-August-31 amount, sibling or military discount math, lunch price, the $3 or $5 meal figures, year-round rates ($850 and $587.50), materials fees, Venmo handle, due dates, or proration. These exist today in `src/config/donationPolicy.ts` and on the schedule landings. Remove them from public pages. One line is allowed:

> Questions about membership, sibling/military discounts, lunch, or payment details? Hannah will walk through them with you.

Flexible hours:

> Need different hours? We have flexible options for parents who need other accommodations — talk with Hannah and we'll see what works for your family.

The Google enrollment form still offers “Part-time (M-TR, 11:30-3:30).” That block is **not** a public schedule. Remove it from the form if you can edit the form. If you cannot, leave a note in the PR and do not describe 11:30–3:30 on the site. Form URL is in `src/i18n/entities/enrollments.ts` (`fall-2026`). Form title today is “Skye View Homeschool Pod Enrollment Application.” Rename any retained form to Montessori Skye View. Align its grade choices with preschool-aged, kindergarten, through 8th grade. Hannah reviews whether birthdate, home address, medical, and pickup fields stay. Do not merge that form’s responses with tour emails.

## Book a Tour

Add `/tour`. Redirect `/book-a-tour` to it. This is the primary call to action. The Google enrollment form stays a separate, secondary path. Do not merge the two lead stores.

Required fields: parent name, phone, email, how many children they want to enroll (1–6+). Optional: child ages or grades, program interest (Part-time / Full-time / Flexible / Not sure), preferred days or times, how they heard about us, message. Consent line: “We'll only use this to contact you about your tour.”

On submit, use the same SMTP style as `src/teach/plain-email.ts`:

1. Email Hannah at nwlvmontessori@gmail.com and Gavin. Include every field, timestamp, and source page. Gavin reads that email; do not build a separate database or status pipeline for tour leads.
2. Email the parent a confirmation with next steps and Hannah’s phone and email. Never include the address. Sentence: “We will reach out within 2 business days to schedule your tour.”
3. Show the same sentence on screen.
4. If SMTP fails, keep the attempt from failing silently: show Hannah’s phone and email.

The exact address is sent only by Hannah herself after she approves the tour. It must not be in code, templates, schema, or analytics payloads.

Placement: hero, main nav, sticky mobile bar, teachers page, top of registration, FAQ, footer.

## `/teach` — recruiting page, and email on the form

Rebuild `/teach` as a recruiting page and put **Teach With Us** in the main nav and in the homepage’s three doors. Public copy:

- Headline: “Teach with us, mama — bring your kids.”
- Substitute rotation, we coordinate the schedule, curriculum provided or your own with director approval.
- “Flexible half-hour (30-minute) blocks.” Never write “1/2-hour.”
- “Substitute moms enroll their own children too — part-time enrollment is fine — so your kids learn alongside the children you teach.”
- Preferred professional or homeschool teaching experience.
- Teaching time counts toward the family contribution. Paid or drop-off opportunities are possibilities only, discussed with Hannah, never guaranteed.
- Reply promise: “Tell us you're interested and Hannah will reply within 48 hours to schedule a short screening chat. Already screened and a next-day teaching need comes up? We'll reach out within 24 hours.”
- Do not publish the background-check sentence until Hannah approves the final wording. Do not publish ratios, CPR, pickup rules, or illness policy.

The current page (`src/views/Teach/TeachPage.tsx`) is a public slot board. Its hero says class spots “are confirmed when you sign up.” That must go. The public page is the screening pitch plus a short form. The slot board is not the public first step, and it must not show empty slots as instantly confirmed.

Screening form fields: name, phone, **email**, experience, ages they would teach, availability.

The existing confirm dialog only asks for a name and submits `email: ''`. `saveTeachEmail` / `loadTeachEmail` in `src/teach/browser.ts` (`msv-teach-email`) are unused. The director note from `directorSignupMessage` in `src/teach/notice.ts` is `Sign up confirmed/requested - {name} - {slots}` and has no way to contact her. Fix every teach form, including that confirm dialog and the screening form:

- Email is required and validated.
- Save it with `saveTeachEmail` and prefill from `loadTeachEmail` on the next visit, same pattern as the name.
- Send the real address on submit. The Netlify Blobs signup record stores that address, not `identityForName`.
- The director email body includes her name and email. Local storage is only on her phone. The email is how Hannah and Gavin reach her.
- If the director email fails, keep the signup (this is already the behavior) and still retain the address on the stored record.

Add a Middle School category. Change the preschool activity description from “Ages 3–5” to “Preschool-aged.” Keep kindergarten as its own category. Keep half-hour blocks.

## Homepage and navigation

Mobile header: logo and name on the left, menu on the right. Menu: Programs, Schedule & Contribution, Teach With Us, Meet Hannah, FAQ, and a Book a Tour button.

Hero: a real, non-identifiable campus photo if one already in the repo is safe; otherwise no new photo of children. Then:

> **Montessori homeschool co-op in Skye Canyon**
> Preschool-aged through 8th grade · Openings at every age · Northwest Las Vegas (89149)
>
> A small, in-person learning community where homeschool moms teach, children learn hands-on and outdoors, and families grow together. Bring your kids, share your gifts, and let us coordinate the schedule.
>
> [Book a tour] [Teach with us]

Trust bar: Small mixed-age community · Director Hannah Olsen, mother of four · Contribution always required — teaching time counts, or $25/hour in lieu · Exact address shared with tour families for privacy.

Three doors: Join as a family / Teach as a mom / Visit first.

Homepage order: hero → Is this your family? → A day at Skye View → Programs by age → Donation and contribution table → Meet Hannah → Teach invitation → Top FAQ → Tour and contact. Skip testimonials.

“Is this your family?” uses only locked facts: you homeschool in Nevada, you can contribute 20 hours a semester or the buyout, preschool-aged through 8th grade, and a tour is the next step.

Farm Animal Time, Community Giveaway, and Spanish sit **below** the co-op story, one sentence each, not in the main nav:

- Farm Animal Time: hands-on time with farm animals as part of campus life.
- Community Giveaway: a community sharing program through Skye View; ask Hannah for current details.
- Spanish: Spanish enrichment is part of the learning experience; ask Hannah how it fits each age band.

Do not publish farm drop-in prices, giveaway ID rules, or a Spanish schedule. No PTA anywhere.

Sticky mobile bar (`src/components/shared/MobileHeroCTA.tsx`): two buttons only, Book a tour and Call/text Hannah. Remove the sponsor/membership chevron from that bar. It must not cover the form or the last line of content.

Footer: remove duplicate registration/membership links. Keep `/registration` and redirect `/enrollments` to it. Move the nondiscrimination policy to a footer text link (page already exists). Remove empty Family Business Partner tiers. Sponsor presence is one footer line, not a tier page: “Interested in supporting Montessori Skye View? Email Hannah at nwlvmontessori@gmail.com.”

Hannah stays Director, mother of four, subject to not inventing credentials. Fix Ally’s literal “/n” typo and which photo is hers. Do not add training claims for Ally or any guide.

## SEO and measurement

Titles and headings may use Skye Canyon homeschool co-op, Northwest Las Vegas Montessori, Centennial Hills homeschool, and 89149. The schedule landing title is neutral: “Schedule & Contribution,” not “Donate.” Group posts must not have to ask for donations; the page states the monthly amounts as the cost of participating.

Track tour submits, teach-form submits, and call/text taps with the analytics already on the site: Google Analytics `G-PY0XJZNFX5` and Google Ads `AW-16665018583`. Do not add a new analytics vendor. Do not put the street address or coordinates in events.

`src/utils/seo.ts` currently names Community Hub, points at skyviewlearning.com, and sets `ageRange` to 3–11. Fix that. Do not invent Facebook or Instagram URLs. If a sameAs URL is not already a confirmed Montessori Skye View profile, remove it.

## Companion change (other repo)

In `/Users/gavin/code/openclaw/.cursor/skills/donation-receipt/`, the receipt PDF currently says Montessori Skye View is a 501(c)(3) and that the gift is tax-deductible. Change that sentence to the pending sentence above. Do not issue deductible language while the determination is pending. Leave a comment that counsel should review the wording. Do not change EIN handling.

## Do not invent — still open

1. 11:30–3:30 stays off the site until someone specifies days, ages, and rate.
2. Do not publish background-check wording, ratios, CPR/first aid, pickup rules, illness or allergy handling, or any guide’s training status.
3. There is no CMS. Copy changes are code changes. Do not add a CMS in this pass.
4. Tour leads live in email only. Do not add a lead database or status funnel.

## Acceptance

- No street address, map pin, or coordinates anywhere public. Privacy sentence is present where location is mentioned.
- Banner matches the locked sentence. No fall-registration, summer-camp, or September start dates. No public calendar.
- One age range: preschool-aged through 8th grade, kindergarten called out, middle school through 8th. One name. One phone. One email.
- Schedule table shows only $750, $1,100, and flexible. Contribution copy includes the $500 per-family buyout. $400, discounts, lunch, year-round rates, and Venmo are not on public pages.
- `/tour` emails Hannah and Gavin, confirms to the parent within the 2-business-day sentence, and never includes the address. SMTP failure shows phone and email.
- `/teach` is a screening-first page in the nav. Every teach form requires email, saves it in local storage, stores it on the signup record, and includes it in the director email.
- No testimonial block. No empty sponsor tiers. Farm, giveaway, and Spanish are one sentence each, below the co-op story.
- Mobile nav and the two-button sticky bar work. `/enrollments` redirects to `/registration`.
- Tests covering the changed copy and the teach email pass.
