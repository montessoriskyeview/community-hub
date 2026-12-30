# Theme

The website follows `/agents/style.md`.

Central tokens live in `src/styles/theme.css`. Seasonal palette selection lives in `src/theme/palettes.ts` and is applied on page load by `public/seasonal-palette.js`.

- One palette at a time, chosen from the Las Vegas calendar date.
- Surfaces use the palette background. Text uses the palette text color.
- The header and form inputs stay white in every season.
- Decorative colors are for rules and non-text accents only.
- Secondary font Alegreya is for titles, body, and descriptions. Primary font Nunito is for buttons, form inputs, navigation, and other actionable UI. Library primitives live in `src/components/ui`.
- Corners are 4px. Spacing uses multiples of 8px.
