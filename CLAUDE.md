# AI Content Guardrails

## Website content brief (current)
Public copy follows `docs/website-msvc-content-brief.md` (PDF: `docs/source/Website-MSVC.pdf`). Cursor rule: `.cursor/rules/website-content.mdc`.

- Public name: **Montessori Skye View Cooperative**. Capitalize the first letter of each word.
- Homepage hero is “A Place to Learn, Grow & Belong.” Other homepage boxes go in toggle dropdowns.
- Amounts live under Contributions, not a visible Pricing label.
- Remove “Teach with us, mama.” Use the approved teach copy.
- FAQ, teacher, drop-in, flexible-schedule, and “Questions about …?” closers follow the brief.
- Avoid leading with “homeschool” on pages meant to attract full-time families.
- Do not invent reviews. Use the brief’s approved filler copy.
- If this brief conflicts with older website-update docs on voice or page copy, follow this brief. Privacy, donation-language, and crawler rules still apply.

## Donation language

This repository is transitioning to a 501(c)(3) nonprofit model. All user-facing monetary language must be framed as donations and family contributions.

## Required terminology
- donation
- family contribution
- in-kind donation
- volunteer contribution

## Avoid in user-facing copy
- tuition
- payment / payments
- fee / fees
- billing
- pricing / price
- refund

## Source of truth for donation requirements
- `src/config/donationPolicy.ts`

When updating contribution amounts, participation thresholds, or donation labels:
1. Update `src/config/donationPolicy.ts` first.
2. Update any dependent views/i18n content that render those values.
3. Run a keyword scan to ensure legacy monetary terms were not reintroduced.

## Legacy compatibility rule
- Legacy route/query aliases (for example, old links) may remain for compatibility.
- Legacy monetary terms must not appear in visible website copy unless explicitly required for legal/historical context.

## Crawler access for new public pages
Every public page must use the shared `RelatedPages` component.

When adding a public page:
1. Follow the route steps in `README.md` and `src/config/siteRoutes.ts`.
2. Render `<RelatedPages paths={[...]} />` on the new view, using public paths from `src/config/siteRoutes.ts`.
3. Link to the new path from `RelatedPages` on a page visitors already reach, unless the header or footer already links to it.
4. Run `src/__tests__/crawler-links.test.tsx`. It fails if a public page is missing Related pages or has no crawlable HTML link.

New blog articles inherit Related pages from `src/components/blog/BlogPostPage.tsx`.
