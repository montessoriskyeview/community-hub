import { emptyTourForm } from './validate';
import { TourFormValues } from './types';

/** Device draft for an unfinished tour request. Cleared after a successful send. */
export const TOUR_DRAFT_STORAGE_KEY = 'msv_tour_draft';

/** Drop drafts older than this so contact details do not sit on a shared device. */
export const TOUR_DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const FIELD_KEYS: ReadonlyArray<keyof TourFormValues> = [
  'parentName',
  'phone',
  'email',
  'childCount',
  'childAges',
  'programInterest',
  'preferredTimes',
  'heardAbout',
  'message',
];

interface ITourDraftRecord {
  savedAt: number;
  values: TourFormValues;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const tourFormHasContent = (values: TourFormValues): boolean =>
  FIELD_KEYS.some(key => values[key].trim().length > 0);

const readField = (record: Record<string, unknown>, key: keyof TourFormValues): string => {
  const value = record[key];
  return typeof value === 'string' ? value : '';
};

const parseDraft = (raw: string | null): ITourDraftRecord | null => {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed) || typeof parsed.savedAt !== 'number' || !isRecord(parsed.values)) {
      return null;
    }
    const values = emptyTourForm();
    const storedValues = parsed.values;
    FIELD_KEYS.forEach(key => {
      values[key] = readField(storedValues, key);
    });
    return { savedAt: parsed.savedAt, values };
  } catch {
    return null;
  }
};

const storage = (): Storage | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export const loadTourDraft = (now: number = Date.now()): TourFormValues | null => {
  const box = storage();
  if (!box) {
    return null;
  }
  try {
    const draft = parseDraft(box.getItem(TOUR_DRAFT_STORAGE_KEY));
    if (!draft) {
      return null;
    }
    if (now - draft.savedAt > TOUR_DRAFT_MAX_AGE_MS) {
      box.removeItem(TOUR_DRAFT_STORAGE_KEY);
      return null;
    }
    return tourFormHasContent(draft.values) ? draft.values : null;
  } catch {
    return null;
  }
};

export const saveTourDraft = (
  values: TourFormValues,
  now: number = Date.now()
): void => {
  const box = storage();
  if (!box) {
    return;
  }
  try {
    if (!tourFormHasContent(values)) {
      box.removeItem(TOUR_DRAFT_STORAGE_KEY);
      return;
    }
    const record: ITourDraftRecord = { savedAt: now, values };
    box.setItem(TOUR_DRAFT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Private mode or a blocked store still leaves the in-memory form usable.
  }
};

export const clearTourDraft = (): void => {
  const box = storage();
  if (!box) {
    return;
  }
  try {
    box.removeItem(TOUR_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage failures after a successful send.
  }
};
