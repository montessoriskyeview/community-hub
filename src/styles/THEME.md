# Theme

The website follows `/agents/style.md`.

Central tokens live in `src/styles/theme.css`. Seasonal palette selection lives in `src/theme/palettes.ts` and is applied on page load by `public/seasonal-palette.js`.

- One palette at a time, chosen from the Las Vegas calendar date.
- Surfaces use the palette background. Text uses the palette text color.
- The header and form inputs stay white in every season.
- Decorative colors are for rules and non-text accents only.
- Alegreya is the default face. Nunito is for buttons, navigation, forms, and labels.
- Corners are 4px. Spacing uses multiples of 8px.
