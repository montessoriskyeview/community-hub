# How to run the website update

Source of truth: `docs/website-update-prompt.md`. These prompts split that work so subagents can run in parallel. Each prompt is self-contained. An agent edits only the files it owns.

Do not invent facts, prices, ages, safety claims, credentials, or schedules. Where the source says omit, leave it off the public site. Outreach posts are out of scope.

## Waves

Agents in one wave do not share files. Start the next wave only after the previous wave has finished and its shared module exists.

### Wave 1 — start together

| Prompt | Owns | Why it can start now |
|---|---|---|
| `01-shared-facts.md` | `src/config/publicCopy.ts` (new), `src/config/donationPolicy.ts`, donation-policy tests | Creates the one shared source for banner, schedule, prices, contribution, and the tax sentence |
| `04-tour-page.md` | New files under `src/views/Tour/`, `src/tour/`, `netlify/functions/tour.ts` | Does not edit `App.tsx` or the shared config |
| `05-teach-recruiting.md` | `src/views/Teach/**`, `src/teach/**`, `src/i18n/pages/teach.ts`, `netlify/functions/teach.ts` | Does not edit `App.tsx`, nav, or `plain-email.ts` |
| `07-donation-receipt.md` | `/Users/gavin/code/openclaw/.cursor/skills/donation-receipt/` | Other repo |

### Wave 2 — after Wave 1

Import from `src/config/publicCopy.ts`. Do not add a second copy of banner, prices, contribution, or the tax sentence.

| Prompt | Owns |
|---|---|
| `02-privacy-name-seo.md` | `public/index.html`, `src/utils/seo.ts`, `src/components/shared/SEO.tsx`, `src/i18n/seo/routes.ts`, location and name-only copy files listed in that prompt |
| `03-schedule-and-contribution.md` | Schedule, registration, enrollment, and donations pages, plus farm/giveaway public price removal |
| `06-homepage-nav-footer.md` | Home, app bar, drawer, footer, sticky bar, FAQ, teachers presentation, sponsor footer |

### Wave 3 — one integrator

`08-integrate-and-accept.md` owns `src/App.tsx` and the cross-page wiring: `/tour`, `/book-a-tour` redirect, `/enrollments` → `/registration`, nav labels, analytics event names, and the acceptance grep. Nobody else edits `src/App.tsx`.

## Conflict rules

- `src/App.tsx` is Wave 3 only.
- `src/utils/analytics.ts` is read-only for every agent. Track events by calling what already exists, from the agent's own module.
- `src/teach/plain-email.ts` and `netlify/functions/plain-email.ts` are read-only. Tour imports that SMTP style; it does not rewrite it.
- `src/config/publicCopy.ts` is Wave 1 only. Later agents import it.
- Google enrollment form: if it cannot be edited, say so in the PR note. Do not describe 11:30–3:30 on the site.

## What each agent returns

- Files changed
- Locked strings now rendered from `publicCopy`
- Anything left for the integrator (route path, nav label, redirect, event name)
- Tests run and their results
- Forbidden strings still present in the files they own
