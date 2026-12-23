import { applySeasonalPalette, readAppliedPaletteId } from './applySeasonalPalette';

describe('applySeasonalPalette', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-palette');
  });

  it('writes the seasonal palette onto the document', () => {
    const paletteId = applySeasonalPalette(new Date('2026-02-15T20:00:00.000Z'));
    expect(paletteId).toBe('03');
    expect(document.documentElement.getAttribute('data-palette')).toBe('03');
    expect(readAppliedPaletteId()).toBe('03');
  });

  it('falls back to palette 01 when the document has no palette yet', () => {
    expect(readAppliedPaletteId()).toBe('01');
  });
});
