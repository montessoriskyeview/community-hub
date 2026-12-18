# Prompt 02 — Privacy, public name, and SEO

You are editing `/Users/gavin/code/community-hub`. Wave 1 has already created `src/config/publicCopy.ts`. Import the organization name, email, area, privacy sentence, tax sentence, and age description from there. Do not hard-code a second copy.

Read `docs/website-update-prompt.md`. Do not invent Facebook or Instagram URLs, credentials, or a street address.

## Own only these files

- `public/index.html`
- `src/utils/seo.ts`
- `src/components/shared/SEO.tsx`
- `src/i18n/seo/routes.ts`
- `src/views/Location.tsx`
- `src/i18n/pages/location.ts`
- `src/config/nonDiscriminationPolicy.ts` (organization name only; do not rewrite the legal protections)
- `src/views/NonDiscriminationPolicy.tsx` (organization name only)
- `src/i18n/pages/philosophy.ts`
- `src/i18n/pages/review.ts`
- `src/views/Accessibility.tsx`
- `src/data/blogPosts.ts`
- `src/components/blog/BlogPage.tsx`
- `src/components/shared/contactUtils.ts` (email and display name only; the phone number is already Hannah’s)
- `src/data/sponsors.schema.json` (description name only)

If a name or coordinate also appears in a file you do not own, list the path and the string in your return. Do not edit that file.

## Do not touch

`src/App.tsx`, `src/views/Home.tsx`, schedule views, registration, donations, teach, tour, `src/config/donationPolicy.ts`, `src/config/publicCopy.ts`, `src/utils/analytics.ts`.

## Name

Public name is **Montessori Skye View**. Remove Community Hub, Homeschool Pod, Learning Center, and Co-op as the organization name. “Homeschool co-op” is fine as a description.

## Contact

One email in structured data and contact copy: `nwlvmontessori@gmail.com`. Remove `info@skyviewlearning.com` and `skyviewlearning.com`.

## Location privacy

Never publish the street address, a map pin, latitude/longitude, a Google Maps query, parking instructions, or arrival instructions. Remove `geo.position`, `ICBM`, and JSON-LD geo from `public/index.html`. Remove coordinates from `src/utils/seo.ts` and any schema you own.

Area-only is allowed: “Private campus in Skye Canyon, Northwest Las Vegas (89149).” ZIP 89149 is allowed. A PostalAddress may contain locality, region, and postal code only.

Wherever location appears in files you own, include the privacy sentence from `publicCopy`.

Check image filenames, alt text, and EXIF in files you own. Do not download new photos. Do not add identifiable photos of children.

## SEO facts

`src/utils/seo.ts` currently names Community Hub, points at skyviewlearning.com, and sets `ageRange` to `3-11 years`. Fix that. Age range is preschool-aged through 8th grade. Do not use `3-11` or `ages 3–12`.

Titles and headings may use Skye Canyon homeschool co-op, Northwest Las Vegas Montessori, Centennial Hills homeschool, and 89149. The schedule landing title is neutral: “Schedule & Contribution”, not “Donate”.

SameAs: if a URL is not already a confirmed Montessori Skye View profile, remove it. Do not invent social URLs.

The only tax sentence is the pending sentence in `publicCopy`. Do not claim licensed, accredited, daycare, school, or tax-deductible.

## Measurement

Do not add an analytics vendor. Existing IDs stay: Google Analytics `GTM-KM6MTHBR` and Google Ads `AW-16665018583`. Do not put a street address or coordinates in events.

## Return

Files changed, coordinates or old names you found outside your file list, and tests you ran.
