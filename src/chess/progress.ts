import { OPENING_LINES } from './repertoire';
import { ILineProgress, IOpeningLine, IReviewUpdate, LineLabel } from './types';

const STORAGE_KEY = 'chess-openings-v1';
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export const NEW_LINES_PER_DAY = 3;
export const REVIEW_BACKLOG_LIMIT = 8;

export function loadProgress(): Record<string, ILineProgress> {
  if (typeof localStorage === 'undefined') {
    return {};
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as Record<string, ILineProgress>;
    if (!parsed || typeof parsed !== 'object') {
      return {};
    }
    return parsed;
  } catch {
    return {};
  }
}

export function saveProgress(progress: Record<string, ILineProgress>): void {
  if (typeof localStorage === 'undefined') {
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function isDue(progress: ILineProgress | undefined, now: number): boolean {
  if (!progress || progress.reviews === 0) {
    return false;
  }
  return progress.dueAt <= now;
}

export function lineLabel(progress: ILineProgress | undefined, now: number): LineLabel {
  if (!progress || progress.reviews === 0) {
    return 'New';
  }
  if (isDue(progress, now)) {
    return progress.streak >= 3 ? 'Review' : 'Due';
  }
  if (progress.streak >= 3) {
    return 'Known';
  }
  return 'Learning';
}

function isSameLocalDay(earlier: number, later: number): boolean {
  const first = new Date(earlier);
  const second = new Date(later);
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

function intervalForStreak(streak: number): number {
  if (streak <= 1) {
    return DAY;
  }
  if (streak === 2) {
    return 2 * DAY;
  }
  if (streak === 3) {
    return 4 * DAY;
  }
  if (streak === 4) {
    return 7 * DAY;
  }
  return 14 * DAY;
}

/**
 * A correct line scores once per local day.
 * Known starts on the third successful day. A miss comes back in two minutes.
 */
export function recordResult(
  current: ILineProgress | undefined,
  correct: boolean,
  now: number
): IReviewUpdate {
  const progress = current ?? {
    streak: 0,
    lapses: 0,
    dueAt: now,
    reviews: 0,
  };

  if (
    correct &&
    progress.lastSuccessAt &&
    progress.streak > 0 &&
    isSameLocalDay(progress.lastSuccessAt, now)
  ) {
    return {
      progress,
      applied: false,
      note: 'Already scored today. Tomorrow is the recall that moves it forward.',
    };
  }

  if (!correct) {
    return {
      progress: {
        streak: 0,
        lapses: progress.lapses + 1,
        dueAt: now + 2 * MINUTE,
        reviews: progress.reviews + 1,
      },
      applied: true,
      note: 'Missed. It comes back in a couple of minutes. Read the idea before the next try.',
    };
  }

  const streak = progress.streak + 1;
  const known = streak >= 3;
  return {
    progress: {
      streak,
      lapses: progress.lapses,
      dueAt: now + intervalForStreak(streak),
      reviews: progress.reviews + 1,
      lastSuccessAt: now,
    },
    applied: true,
    note: known
      ? 'Marked known. The next review waits a few days, then a week.'
      : 'Correct. Come back tomorrow to move it forward.',
  };
}

export function buildQueue(
  lines: IOpeningLine[],
  progress: Record<string, ILineProgress>,
  now: number
): IOpeningLine[] {
  const due = lines
    .filter(line => isDue(progress[line.id], now))
    .sort((left, right) => progress[left.id].dueAt - progress[right.id].dueAt);

  const allowance = due.length >= REVIEW_BACKLOG_LIMIT ? 0 : NEW_LINES_PER_DAY;
  const fresh = lines
    .filter(line => {
      const entry = progress[line.id];
      return !entry || entry.reviews === 0;
    })
    .slice(0, allowance);

  return [...due, ...fresh];
}

export function nextDueAt(
  progress: Record<string, ILineProgress>,
  now: number,
  lines?: IOpeningLine[]
): number | null {
  const entries = lines
    ? lines.map(line => progress[line.id]).filter((entry): entry is ILineProgress => Boolean(entry))
    : Object.values(progress);
  const upcoming = entries
    .filter(entry => entry.reviews > 0 && entry.dueAt > now)
    .map(entry => entry.dueAt);

  if (upcoming.length === 0) {
    return null;
  }

  return Math.min(...upcoming);
}

export function progressCounts(
  progress: Record<string, ILineProgress>,
  now: number,
  lines: IOpeningLine[] = OPENING_LINES
): { known: number; learning: number; fresh: number; due: number } {
  return lines.reduce(
    (counts, line) => {
      const label = lineLabel(progress[line.id], now);
      if (label === 'New') {
        counts.fresh += 1;
      } else if (label === 'Known') {
        counts.known += 1;
      } else if (label === 'Learning') {
        counts.learning += 1;
      } else {
        counts.due += 1;
      }
      return counts;
    },
    { known: 0, learning: 0, fresh: 0, due: 0 }
  );
}
