import {
  TOUR_DRAFT_MAX_AGE_MS,
  TOUR_DRAFT_STORAGE_KEY,
  clearTourDraft,
  loadTourDraft,
  saveTourDraft,
  tourFormHasContent,
} from './draft';
import { emptyTourForm } from './validate';

describe('tour draft storage', () => {
  const store: Record<string, string> = {};

  beforeEach(() => {
    Object.keys(store).forEach(key => {
      delete store[key];
    });
    (window.localStorage.getItem as jest.Mock).mockImplementation(
      (key: string) => store[key] ?? null
    );
    (window.localStorage.setItem as jest.Mock).mockImplementation(
      (key: string, value: string) => {
        store[key] = value;
      }
    );
    (window.localStorage.removeItem as jest.Mock).mockImplementation((key: string) => {
      delete store[key];
    });
  });

  it('saves and restores a draft with content', () => {
    const values = { ...emptyTourForm(), parentName: 'Ada Lovelace', childCount: '2' };
    saveTourDraft(values, 1_000);
    expect(loadTourDraft(1_000)).toEqual(values);
    expect(tourFormHasContent(emptyTourForm())).toBe(false);
  });

  it('clears the draft after a successful send', () => {
    saveTourDraft({ ...emptyTourForm(), email: 'ada@example.com' }, 1_000);
    clearTourDraft();
    expect(loadTourDraft(1_000)).toBeNull();
    expect(store[TOUR_DRAFT_STORAGE_KEY]).toBeUndefined();
  });

  it('drops a draft older than the max age', () => {
    saveTourDraft({ ...emptyTourForm(), phone: '7025550100' }, 1_000);
    expect(loadTourDraft(1_000 + TOUR_DRAFT_MAX_AGE_MS + 1)).toBeNull();
  });

  it('ignores a corrupt draft', () => {
    store[TOUR_DRAFT_STORAGE_KEY] = '{not json';
    expect(loadTourDraft()).toBeNull();
  });
});
