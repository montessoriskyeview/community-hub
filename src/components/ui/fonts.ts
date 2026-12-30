/** Primary face for buttons, form inputs, and other actionable UI. */
export const FONT_PRIMARY = 'var(--font-primary)';

/** Secondary face for titles, body copy, and descriptions. */
export const FONT_SECONDARY = 'var(--font-secondary)';

export type FontRole = 'primary' | 'secondary';

export const fontFamilyForRole = (role: FontRole): string =>
  role === 'primary' ? FONT_PRIMARY : FONT_SECONDARY;
