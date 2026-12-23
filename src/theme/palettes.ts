export type PaletteId = '01' | '02' | '03' | '04';

export interface IPalette {
  id: PaletteId;
  name: string;
  background: string;
  text: string;
  decorative: readonly [string, string, string];
}

export const FALLBACK_PALETTE_ID: PaletteId = '01';
export const BANNER_STRIP = '#EAE6DC';
export const LAS_VEGAS_TIME_ZONE = 'America/Los_Angeles';

export const PALETTES: Record<PaletteId, IPalette> = {
  '01': {
    id: '01',
    name: 'Earth & Foundation',
    background: '#EAE6DC',
    text: '#514C43',
    decorative: ['#A3AA91', '#737B61', '#B77F65'],
  },
  '02': {
    id: '02',
    name: 'Woodland & Wonder',
    background: '#E8E5D9',
    text: '#56564B',
    decorative: ['#9DAA9A', '#596D60', '#A9A18B'],
  },
  '03': {
    id: '03',
    name: 'Desert Bloom',
    background: '#F0E9DE',
    text: '#65564E',
    decorative: ['#B9B49B', '#C18D82', '#C6A46C'],
  },
  '04': {
    id: '04',
    name: 'Harvest & Hearth',
    background: '#E9E1D3',
    text: '#51483F',
    decorative: ['#9B826C', '#A66E52', '#A49A75'],
  },
};

export const isPaletteId = (value: string | null | undefined): value is PaletteId =>
  value === '01' || value === '02' || value === '03' || value === '04';

/** Las Vegas calendar parts for an instant. Falls back only if Intl fails. */
export const getLasVegasDateParts = (
  date: Date
): { year: number; month: number; day: number } => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: LAS_VEGAS_TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date);

  const read = (type: string) =>
    Number(parts.find(part => part.type === type)?.value);

  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
  };
};

/**
 * Seasonal palette for a Las Vegas calendar date.
 * Switch dates already include the 14-day lead.
 */
export const getPaletteIdForDate = (date: Date = new Date()): PaletteId => {
  try {
    const { month, day } = getLasVegasDateParts(date);
    if (!month || !day) {
      return FALLBACK_PALETTE_ID;
    }

    const monthDay = month * 100 + day;

    if (monthDay >= 1117 || monthDay <= 214) {
      return '01';
    }
    if (monthDay >= 215 && monthDay <= 517) {
      return '03';
    }
    if (monthDay >= 518 && monthDay <= 817) {
      return '02';
    }
    if (monthDay >= 818 && monthDay <= 1116) {
      return '04';
    }

    return FALLBACK_PALETTE_ID;
  } catch {
    return FALLBACK_PALETTE_ID;
  }
};

export const getPalette = (id: PaletteId = FALLBACK_PALETTE_ID): IPalette =>
  PALETTES[id] ?? PALETTES[FALLBACK_PALETTE_ID];
