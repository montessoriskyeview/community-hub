import { getPaletteIdForDate } from './palettes';

describe('seasonal palette schedule', () => {
  it.each([
    ['2026-02-14T20:00:00.000Z', '01'],
    ['2026-02-15T20:00:00.000Z', '03'],
    ['2026-05-17T20:00:00.000Z', '03'],
    ['2026-05-18T20:00:00.000Z', '02'],
    ['2026-08-17T20:00:00.000Z', '02'],
    ['2026-08-18T20:00:00.000Z', '04'],
    ['2026-11-16T20:00:00.000Z', '04'],
    ['2026-11-17T20:00:00.000Z', '01'],
  ])('uses the switch-date palette on %s', (iso, palette) => {
    expect(getPaletteIdForDate(new Date(iso))).toBe(palette);
  });

  it('keeps palette 01 across the year rollover', () => {
    expect(getPaletteIdForDate(new Date('2026-12-31T20:00:00.000Z'))).toBe('01');
    expect(getPaletteIdForDate(new Date('2027-01-01T20:00:00.000Z'))).toBe('01');
  });

  it('uses palette 03 on February 29 in a leap year', () => {
    expect(getPaletteIdForDate(new Date('2028-02-29T20:00:00.000Z'))).toBe('03');
  });

  it('changes at midnight in Las Vegas, not UTC', () => {
    // 2026-02-15 07:59 UTC is still 2026-02-14 23:59 in Las Vegas (PST).
    expect(getPaletteIdForDate(new Date('2026-02-15T07:59:00.000Z'))).toBe('01');
    // 2026-02-15 08:00 UTC is 2026-02-15 00:00 in Las Vegas.
    expect(getPaletteIdForDate(new Date('2026-02-15T08:00:00.000Z'))).toBe('03');
  });

  it('uses the Las Vegas date when the instant is evening in Tokyo', () => {
    // 2026-05-18 10:00 JST is still 2026-05-17 in Las Vegas.
    expect(getPaletteIdForDate(new Date('2026-05-18T01:00:00.000Z'))).toBe('03');
    // 2026-05-18 16:00 JST is 2026-05-18 00:00 in Las Vegas (PDT).
    expect(getPaletteIdForDate(new Date('2026-05-18T07:00:00.000Z'))).toBe('02');
  });
});
