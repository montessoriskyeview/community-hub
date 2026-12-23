# Montessori Skye View — Style Guide
Published at `/agents/style.md`. Shared rules for the website and flyers. Flyer-only rules are in `/agents/flyers.md`.

## Direction
Calm, warm, grounded, child-centered, and nature-connected, informed by Montessori and Waldorf aesthetics. Educational without looking institutional or childish. Generous whitespace.

## Palettes
| Palette | Background | Text | Decorative only |
|---|---|---|---|
| 01 Earth & Foundation | `#EAE6DC` | `#514C43` (6.8:1) | `#A3AA91`, `#737B61`, `#B77F65` |
| 02 Woodland & Wonder | `#E8E5D9` | `#56564B` (5.9:1) | `#9DAA9A`, `#596D60`, `#A9A18B` |
| 03 Desert Bloom | `#F0E9DE` | `#65564E` (5.8:1) | `#B9B49B`, `#C18D82`, `#C6A46C` |
| 04 Harvest & Hearth | `#E9E1D3` | `#51483F` (6.9:1) | `#9B826C`, `#A66E52`, `#A49A75` |

Use one palette at a time. Add no other colors. Manual palette overrides are flyer-only; never add them to the website.

## Seasonal schedule
| Switch date (yearly) | Palette | Season starts |
|---|---|---|
| February 15 | 03 | March 1 |
| May 18 | 02 | June 1 |
| August 18 | 04 | September 1 |
| November 17 | 01 | December 1 |

- Switch dates already include the 14-day lead. Do not subtract again. Same dates in leap years. Example: on February 20, use Palette 03 even though Season 03 starts March 1.
- Dates are Las Vegas calendar dates (`America/Los_Angeles`), changing at 12:00 a.m.

## Contrast (required)
- All text uses the palette's text color on its background color, including headings and small print.
- Never set text in decorative colors or place text on them, and never lighten text with opacity or tints.
- Do not place text over photographs.

## Fonts
[Alegreya](https://fonts.google.com/specimen/Alegreya) is the default. [Nunito](https://fonts.google.com/specimen/Nunito) is only for buttons, navigation, form fields, labels, and small practical details, or where the user specifies it. Weights: 400 and 700. Include standard serif/sans-serif fallback stacks when embedded or web fonts are unavailable.

| Level | Font | Web | Flyer |
|---|---|---|---|
| Title | Alegreya 700 | 2–3rem | 32–40pt |
| Section heading | Alegreya 700 | 1.75rem | 18–22pt |
| Subheading | Alegreya 700 | 1.375rem | 14–16pt |
| Body | Alegreya 400 | 1.125rem | 12–13pt |
| Practical details, labels | Nunito 400/700 | 1rem | 11pt |

Line height: 1.2 for headings, 1.5 for body.

## Shared details
- Rules: 1px, decorative color.
- Corners: 4px radius (including surfaces, controls, and `og-image.webp` containers where framed).
- Spacing: multiples of 8px on web, 0.125in in print.
- Links, emails, and phone numbers: wrap cleanly without clipping margins; never truncate essential contact details.

## Banner and logo
- Use supplied artwork only. Never crop, stretch, recolor, or recreate it. If `logo.webp`, `flyer-banner.webp`, or `og-image.webp` is missing, stop and ask for it rather than substituting or generating one.
- Always place `flyer-banner.webp` on a neutral strip of `#EAE6DC`, in every season. This is the one exception to the single-palette rule.
- Dimensions apply to the inner artwork unless noted; the `#EAE6DC` strip wraps outside it with padding.
- Banner: `flyer-banner.webp`, 7:1. Logo: `logo.webp`. Link preview: `og-image.webp`.

## Content and images
- Warm, direct, concise language. No hype.
- Never invent dates, fees, contacts, credentials, or outcomes.
- Use authentic, approved photographs in natural light. Never generate images or imply that a stock image shows Skye View people or places.

## Website
- One seasonal palette applies to the whole site, automatically, with no rebuild or redeploy. Apply it on page load, before first paint where possible. Fall back to 01. No theme switcher.
- Define colors, fonts, and spacing as central tokens. Surfaces and muted text use the background and text colors respectively.
- Links: text color, underlined. Primary buttons: text-color fill, background-color label. Secondary/outline controls: explicit border in text color; disabled states must remain legible and distinguishable without relying on color alone. Focus outlines: text color.
- Selected and hover states must not rely on color alone.
- Header keeps `logo.webp`; `og-image.webp` stays the preview image. Add the banner to the site footer at a 7:1 aspect ratio, at most `24.5rem` wide (with matching `#EAE6DC` strip and equivalent padding), with alt text.
- Meet WCAG AA, support keyboard use and reduced motion, and check mobile and desktop.

## Implementation (coding agent only)
- Inspect the codebase first. Change styling only; preserve content, routes, forms, analytics, and behavior. Add no dependency without explaining it.
- Publish these two files unchanged at `/agents/style.md` and `/agents/flyers.md`.
- Test each switch date and the day before, the year rollover, February 29, and a non-Las Vegas system time zone.
- Report files changed, checks run, and open issues. Claim only tests actually run.
