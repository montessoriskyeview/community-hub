# Prompt 09 — Supervised first classes, background policy, teacher badges, flexible hours

You are editing `/Users/gavin/code/community-hub`. Publish the Dec 15, 2026 vetting policy and the flexible-hours accommodation. Audience: a homeschool mom deciding whether other moms will be alone with her children, and whether a schedule that is not 9–1 or 8–4 can still work.

Use the sentences in this prompt. Do not invent ratios, CPR, school-wide first aid, pickup, illness, allergy, licensing, or credential claims. Do not publish the internal `$100` application-processing amount. Do not headline the homeschool exemption.

Voice is Hannah’s, mom to mom. Lead with the safeguard (screening and supervised first classes). The homeschool path is a later clause in the same paragraph, never the heading.

## Own only these files

- `src/config/publicCopy.ts`
- `src/config/publicCopy.test.ts`
- `src/i18n/pages/teach.ts`
- `src/views/Teach/TeachScreeningForm.tsx`
- `src/teach/teach.test.ts`
- `src/i18n/pages/teachers.ts`
- `src/i18n/entities/teachers.ts`
- `src/views/Teachers.tsx`
- `src/views/FAQ.tsx`
- `src/views/Home.tsx`
- `src/views/Schedule/ContributionTable.tsx`
- `src/views/Schedule/__tests__/Schedule.test.tsx`
- `src/views/Schedule/__tests__/ScheduleLastItemVisibility.test.tsx`
- `src/__tests__/App.mobile.test.tsx` and `src/__tests__/__snapshots__/App.mobile.test.tsx.snap` only if the homepage snapshot fails because of the new chart note

## Do not touch

`src/App.tsx`, nav, SEO, blog posts, `src/config/donationPolicy.ts`, teach submit/API/email code, screening form fields, `src/i18n/pages/schedule.ts`, teacher photos, teacher bios, and the `director` object in `publicCopy.ts`.

`schedulePageContent` in `src/i18n/pages/schedule.ts` is not imported by any view. Do not add a second copy of these sentences there.

## Why the current site is wrong

Confirmed policy (Gavin, Dec 15, 2026), for your judgment only. Public pages use the wording below, not a paraphrase, and they omit the `$100`.

- First-time volunteers complete a short screening with Director Hannah.
- Volunteers who have homeschooled their own children: no background check. Screening plus supervision for their first few classes is the vetting path.
- All other volunteers: background check required. Application processing is `$100` internally. Do not put that amount, or the words fee, tuition, billing, pricing, or refund, on the site.
- Follow-up: within 24 hours for next-day teaching signups from already-screened volunteers, within 48 hours otherwise.

What is on the site today:

- `teachPageContent.heroReply` in `src/i18n/pages/teach.ts` already promises a screening chat and the 24/48-hour reply. Leave `heroReply` and `interestSentBody` as they are. The page never says what happens after that chat: supervised first classes, and who needs a background check.
- `src/teach/teach.test.ts` stringifies all of `teachPageContent` and asserts it does not contain `background check`. That assertion was correct before this policy was public. Update it. Do not delete the rest of that test (hero strings, no “confirmed when you sign up”, no `tuition` / `billing` / `pricing` / `refund`).
- `src/views/Teachers.tsx` and `src/i18n/pages/teachers.ts` have no safety section. The hero only says Hannah is Director and a mother of four.
- `src/views/FAQ.tsx` has no vetting question.
- Flexible hours for families who need an accommodation other than part-time, full-time, or drop-in are missing. `flexibleHoursLine` in `src/config/publicCopy.ts` is the drop-in explanation: “Drop-in visits are for families who are not choosing a full-time or part-time schedule. The suggested donation is hourly. Hannah can share the current amount.” Keep that string and that meaning. FAQ “Can hours be different?” currently renders `flexibleHoursLine`, so it never answers yes.
- The Drop-in column (`flexibleSchedule`, name `Drop-in`) stays. Flexible hours are an extra arrangement with Hannah, not a rename of drop-in and not guaranteed any-hours childcare.

## Teach page, under screening

In `TeachScreeningForm`, the card heading is `teachPageContent.screeningTitle` (“Tell us you are interested”). Directly under that `h2`, before the fields, add an `h3` and one paragraph. Copy lives on `teachPageContent` (new fields). Do not put this only in the hero, and do not rewrite `heroReply`.

Heading: `How we vet substitute teachers.`

Paragraph, exact:

> Every first-time volunteer starts with a short screening chat with Hannah, our Director. Your first few classes are supervised, so you are never thrown in alone — and neither are our kids. Volunteers who have homeschooled their own children are vetted through screening and supervised classes; a background check is required for everyone else. Hannah replies within 48 hours, and within 24 hours when a next-day teaching need comes up for already-screened volunteers.

The heading must not say “no background check” or lead with the homeschool exemption.

In `src/teach/teach.test.ts`, replace the `not.toContain('background check')` assertion. Assert the new paragraph equals the sentence above, that `supervised` appears, and that neither the heading nor the paragraph matches `/no background check/i`. Keep the bans on tuition, billing, pricing, refund, and “confirmed when you sign up”.

## Teachers page, safety section

In `src/views/Teachers.tsx`, add a card between the hero `ContentContainer` and the teacher grid, so the safeguard is read before the bios. Follow the existing card style (white background, 3px border, `boxShadow: var(--shadow-lg)`, left or center text consistent with the hero). Heading level `h2`. Copy fields go on `teachersPageContent` in `src/i18n/pages/teachers.ts`.

Heading: `Who is with your children?`

Paragraph, exact:

> Hannah Olsen, our Director and a mother of four, screens every volunteer teacher personally. New volunteers teach their first few classes supervised.

Do not add ratios, CPR, first aid, pickup, or illness language to this section. Do not add credentials to the `director` export. `publicCopy.test.ts` locks that object to Hannah Olsen, Director, mother of four, without extra credentials.

## Teacher badges

`TeacherProfile` in `src/i18n/entities/teachers.ts` is `name`, `title`, `image`, `bio`, optional `hidden`. Add an optional `extra` object. Badge flags live only there.

```ts
extra?: {
  firstAid?: boolean;
  certifications?: boolean;
  professionalEducator?: boolean;
};
```

Set flags only on these profiles. Do not change bios, titles, `hidden`, or image imports. Kimi and Verna still use the placeholder image strings `'kimi'` and `'verna'`. Leave them.

| Profile | Flag | Badge label |
|---|---|---|
| Mrs. Hannah | `extra.certifications: true` | Certifications |
| Ms. Kimi | `extra.firstAid: true` | First aid training |
| Ms. Verna | `extra.professionalEducator: true` | 5+ years as a professional educator |

`professionalEducator` means that one label. Do not store a freeform year string and do not invent a school, subject, or license. Hannah’s bio already names her teaching certificates. The badge says “Certifications” only. Do not add certificate names, CPR, or a school-wide first-aid claim. Kimi’s badge is a credential on her card, not a statement that the school provides first aid.

Mrs. Ally stays `hidden: true` and has no `extra`.

In `renderTeacherCard`, under the title and above the bio, render a list only when at least one flag is true. One visible text label per flag, in the order certifications, first aid, professional educator. Text labels, not color alone and not emoji. Contrast against the white card. The list is not a link. Do not reuse `SponsorTierBadge`.

## FAQ vetting question

`src/views/FAQ.tsx` inlines unique answers and imports shared lines from `publicCopy`. Add a `CollapseContainer` immediately after “Who is this for?”.

Title: `Who teaches my child, and how are they vetted?`

Answer, exact. Put it in `publicCopy.ts` as its own export (name it clearly, for example `vettingFaqAnswer`) and render that export. Do not reuse the Teach or Teachers paragraphs. The three wordings are intentional.

> Substitute teachers are mostly homeschool moms from our own community, coordinated by Hannah. Everyone starts with a screening chat with Hannah and teaches their first few classes supervised. A background check is required unless the volunteer has homeschooled her own children, in which case screening plus supervised classes is our vetting path. Questions? Ask Hannah on your tour — she will walk you through it.

Same rule: screening and supervision come before the exemption. No ratios, CPR, pickup, illness, or `$100`.

## Flexible hours

Add two new exports to `src/config/publicCopy.ts` and to the `publicCopy` object. Do not edit `flexibleHoursLine` or `flexibleSchedule`.

Chart note, used on the homepage and on every schedule table. Exact:

> Need different hours? We have flexible options for parents who need other accommodations. Talk with Hannah and we will see what works for your family.

FAQ answer, replacing the body of “Can hours be different?”. Exact:

> Yes. Beyond part-time (Mon–Thu, 9:00–1:00), full-time (Mon–Fri, 8:00–4:00), and drop-in, we offer flexible hours for parents who need other accommodations. Talk with Hannah about what your family needs.

Those times match `partTimeSchedule.schedule` and `fullTimeSchedule.schedule`. Use this sentence as written. Do not compose a different one.

Placement:

- Homepage: `src/views/Home.tsx`. The donation chart is the table in the “Donation and contribution” card (`scheduleRows`, inside `HorizontalScroll`). Render the chart note immediately after that `HorizontalScroll`, before `{taxSentence}`. Keep `{flexibleHoursLine}` in the earlier “A day at Skye View” card.
- Schedule: `ContributionTable` is the chart for `/schedule`, part-time, and full-time. Render the same chart note immediately after `HorizontalScroll`, before `workedExamplesSentence`. Keep the existing `flexibleHoursLine` paragraph where it is (after `hannahQuestionsLine`).
- FAQ: stop passing `flexibleHoursLine` into “Can hours be different?”. Pass the new Yes answer.

Render “Need different hours?” in `<strong>` at the start of that one paragraph, then the rest of the sentence. Body line-height stays 1.5. Match the surrounding `marginTop: var(--spacing-lg)`.

Honest boundary, already in the sentences: flexible by arrangement with Hannah. Do not add “any hours”, “whenever you need”, “guaranteed”, “childcare”, or “daycare”.

## Tests

- `publicCopy.test.ts`: lock both new strings exactly. Assert `flexibleHoursLine` is still the drop-in sentence. Assert `director` is unchanged.
- `teach.test.ts`: lock the vetting heading and paragraph as specified above.
- `Schedule.test.tsx` and `ScheduleLastItemVisibility.test.tsx`: still expect `flexibleHoursLine`. Also expect the chart note. `getByText` of the full sentence will fail if `<strong>` splits it. Match `/Need different hours\?/` and `/flexible options for parents who need other accommodations/`. The visibility test covers Schedule, FullTimeLanding, and PartTimeLanding because they all render `ContributionTable`.
- Teachers: render `Teachers` (wrap with `BrowserRouter` only if a link requires it; this page has no router links today). Expect the safety heading, the safety paragraph, “Certifications”, “First aid training”, and “5+ years as a professional educator”. Expect Mrs. Ally’s name not to be in the document. Put the test next to the view, `src/views/Teachers.test.tsx`. That new test file is in scope.
- FAQ has no test file. The locked `publicCopy` export is the string lock. Do not add a FAQ test file unless a render test is the only way you can see the new question. Prefer importing the export from FAQ so the page cannot drift.
- Homepage snapshot `src/__tests__/__snapshots__/App.mobile.test.tsx.snap` includes the drop-in sentence under “A day at Skye View”. Updating the snapshot is expected. The drop-in sentence must remain. The chart note must appear under the donation table.

After editing, search the files you touched for `tuition`, `fee`, `billing`, `pricing`, `refund`, and `$100`. None of those belong in the new copy. `payment` already exists in `hannahQuestionsLine`. Do not spread it.

## Return

Files changed. The three vetting strings and where each renders. The two new `publicCopy` export names. Badge flags set. Confirmation that `flexibleHoursLine`, the Drop-in column, `heroReply`, and `director` were not rewritten. Tests run and their results.
