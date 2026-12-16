# Prompt 04 — Book a Tour page

You are editing `/Users/gavin/code/community-hub`. Build the tour form and its emails as new files. Do not wire the route. Wave 3 owns `src/App.tsx` and will mount `/tour` and redirect `/book-a-tour`.

Read `docs/website-update-prompt.md`. Do not invent facts. The exact campus address is sent only by Hannah after she approves the tour. It must not be in code, templates, schema, or analytics payloads.

## Own only these files

- `src/views/Tour/**` (new)
- `src/tour/**` (new)
- `netlify/functions/tour.ts` (new)
- Tests colocated with those files

You may import from `src/teach/plain-email.ts` and `src/config/publicCopy.ts`. If `publicCopy` does not exist yet, use the locked sentences below and leave a `// integrator: switch to publicCopy` comment on those strings. Do not create `publicCopy.ts` yourself if Wave 1 is also writing it.

## Do not touch

`src/App.tsx`, nav, footer, home, `src/teach/**`, `src/teach/plain-email.ts`, `netlify/functions/plain-email.ts`, `src/utils/analytics.ts`, `src/config/donationPolicy.ts`.

## Page

`/tour` is the primary call to action. The Google enrollment form stays a separate, secondary path. Do not merge the two lead stores. No paperwork before a tour.

Required fields: parent name, phone, email, how many children they want to enroll (1–6+).

Optional: child ages or grades, program interest (Part-time / Full-time / Flexible / Not sure), preferred days or times, how they heard about us, message.

Consent line: `We'll only use this to contact you about your tour.`

On-screen confirmation, and the parent email, use: `We will reach out within 2 business days to schedule your tour.`

If SMTP fails, do not fail silently: show Hannah’s phone `(760) 534-0671` and email `nwlvmontessori@gmail.com`.

Include the privacy sentence near any location mention: `For our children's privacy and safety, we share our exact campus address with families when we schedule a tour. Reach out to Hannah and she'll take care of you.` Area-only is allowed. Never include the street address.

## Email

Use the same SMTP style as `src/teach/plain-email.ts` (import it; do not rewrite it).

1. Email Hannah at nwlvmontessori@gmail.com and Gavin. Include every field, timestamp, and source page. Gavin reads that email. Do not build a database or status pipeline for tour leads.
2. Email the parent a confirmation with next steps and Hannah’s phone and email. Never include the address. Use the 2-business-day sentence.
3. Show that same sentence on screen.
4. SMTP failure shows phone and email.

Look up how teach already addresses Gavin before adding a recipient. Use the existing recipient pattern. Do not invent a new inbox if the code already has Gavin’s address. If it does not, send Hannah’s copy to nwlvmontessori@gmail.com and report that Gavin’s address was not in the repo so the integrator can add it. Do not guess an email.

## Analytics

Track tour submits with the analytics already on the site. Call existing helpers. Do not edit `src/utils/analytics.ts`. Do not add a vendor. Do not put the street address or coordinates in events. Export the event name you used so the integrator can document it.

## Export for the integrator

Default-export the page component. In your return, state:

- Component path
- Desired route: `/tour`
- Redirect: `/book-a-tour` → `/tour`
- Event name for a successful submit
- Whether Gavin’s email was found

## Tests

Cover required-field validation, the confirmation sentence, absence of a street address in the parent email body, and the SMTP-failure path showing phone and email.
