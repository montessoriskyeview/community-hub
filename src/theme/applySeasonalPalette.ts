import {
  FALLBACK_PALETTE_ID,
  getPaletteIdForDate,
  isPaletteId,
  type PaletteId,
} from './palettes';

export const PALETTE_ATTRIBUTE = 'data-palette';

export const readAppliedPaletteId = (): PaletteId => {
  if (typeof document === 'undefined') {
    return FALLBACK_PALETTE_ID;
  }

  const applied = document.documentElement.getAttribute(PALETTE_ATTRIBUTE);
  return isPaletteId(applied) ? applied : FALLBACK_PALETTE_ID;
};

/** Apply the seasonal palette to the document. Safe to call more than once. */
export const applySeasonalPalette = (date: Date = new Date()): PaletteId => {
  const paletteId = getPaletteIdForDate(date);

  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute(PALETTE_ATTRIBUTE, paletteId);
  }

  return paletteId;
};
