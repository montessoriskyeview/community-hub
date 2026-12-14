import {
  ACTIVITIES,
  ACTIVITY_BY_ID,
  MAX_SIGNUP_SLOTS,
  PLATFORM_LIMITS,
  STORAGE_BUDGET_BYTES,
} from './config';
import {
  adjacentWeek,
  isIsoDate,
  mondayOfWeek,
  signupTooSoon,
  slotEnded,
  visibleDays,
  zonedClock,
} from './time';
import {
  ActivityBoardView,
  BoardView,
  Claim,
  ClaimStatus,
  LeaderboardEntry,
  MineClaim,
  MineSummary,
  ReviewClaim,
  SignupInput,
  SlotCell,
  StorageReport,
  WeekDoc,
} from './types';

export interface MutationOk<T> {
  ok: true;
  doc: WeekDoc;
  value: T;
}

export interface MutationError {
  ok: false;
  error: string;
  status: number;
}

export type Mutation<T> = MutationOk<T> | MutationError;

const MAX_NAME = 80;
const MAX_LESSON = 200;
const MAX_REASON = 300;

const empty = (status: number, error: string): MutationError => ({
  ok: false,
  error,
  status,
});

export const cleanText = (value: unknown, max: number): string => {
  if (typeof value !== 'string') {
    return '';
  }
  let cleaned = '';
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    cleaned += code < 32 || code === 127 ? ' ' : value[index];
  }
  return cleaned.trim().replace(/\s+/g, ' ').slice(0, max);
};

export const normalizeEmail = (value: unknown): string =>
  cleanText(value, 120).toLowerCase();

const emailOk = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/** Stable private identity when a member signs up with a name and no email. */
export const identityForName = (name: string): string =>
  `name:${cleanText(name, MAX_NAME).toLocaleLowerCase()}`;

export const emptyWeek = (weekStart: string): WeekDoc => ({
  weekStart,
  claims: [],
});

export const hoursFromHalves = (halves: number): number => halves / 2;

export const slotKey = (date: string, start: string): string =>
  `${date}|${start}`;

const occupiesSpot = (status: ClaimStatus): boolean =>
  status === 'confirmed' || status === 'pending';

export const confirmedCount = (
  doc: WeekDoc,
  activity: string,
  date: string,
  start: string
): number =>
  doc.claims.filter(
    claim =>
      claim.activity === activity &&
      claim.date === date &&
      claim.start === start &&
      claim.status === 'confirmed'
  ).length;

export const parseWeek = (raw: string, weekStart: string): WeekDoc => {
  try {
    const parsed = JSON.parse(raw) as WeekDoc;
    if (!parsed || !Array.isArray(parsed.claims)) {
      return emptyWeek(weekStart);
    }
    return {
      weekStart,
      claims: parsed.claims.filter(
        claim =>
          claim &&
          typeof claim.id === 'string' &&
          typeof claim.date === 'string' &&
          typeof claim.start === 'string' &&
          typeof claim.email === 'string'
      ),
    };
  } catch {
    return emptyWeek(weekStart);
  }
};

const mineStatus = (
  doc: WeekDoc,
  activity: string,
  date: string,
  start: string,
  email: string | null
): ClaimStatus | null => {
  if (!email) {
    return null;
  }
  const mine = doc.claims.filter(
    claim =>
      claim.email === email &&
      claim.activity === activity &&
      claim.date === date &&
      claim.start === start &&
      claim.status !== 'denied'
  );
  if (mine.some(claim => claim.status === 'confirmed')) {
    return 'confirmed';
  }
  if (mine.some(claim => claim.status === 'pending')) {
    return 'pending';
  }
  return null;
};

const buildActivity = (
  doc: WeekDoc,
  activityId: (typeof ACTIVITIES)[number]['id'],
  days: string[],
  now: Date,
  email: string | null
): ActivityBoardView => {
  const activity = ACTIVITY_BY_ID[activityId];
  const cells: SlotCell[] = [];
  days.forEach(date => {
    activity.starts.forEach(start => {
      if (slotEnded(date, start, now)) {
        return;
      }
      const filled = confirmedCount(doc, activity.id, date, start);
      const mine = mineStatus(doc, activity.id, date, start, email);
      const full = activity.spots !== null && filled >= activity.spots;
      const held = mine === 'confirmed' || mine === 'pending';
      cells.push({
        date,
        start,
        filled,
        spots: activity.spots,
        mine,
        selectable: !full && !held,
      });
    });
  });
  return {
    id: activity.id,
    label: activity.label,
    description: activity.description,
    board: activity.board,
    needsLesson: activity.needsLesson,
    spots: activity.spots,
    starts: activity.starts,
    cells,
  };
};

export const leaderboardFrom = (docs: WeekDoc[]): LeaderboardEntry[] => {
  const totals = new Map<string, { family: string; halves: number }>();
  docs.forEach(doc => {
    doc.claims.forEach(claim => {
      if (claim.status !== 'confirmed' || !claim.family) {
        return;
      }
      const key = claim.family.toLocaleLowerCase();
      const current = totals.get(key) ?? { family: claim.family, halves: 0 };
      current.halves += 1;
      totals.set(key, current);
    });
  });
  return Array.from(totals.values())
    .map(entry => ({
      family: entry.family,
      hours: hoursFromHalves(entry.halves),
    }))
    .sort((a, b) => b.hours - a.hours || a.family.localeCompare(b.family));
};

export const mineFrom = (docs: WeekDoc[], email: string): MineSummary => {
  const claims: MineClaim[] = [];
  let confirmed = 0;
  let pending = 0;
  docs.forEach(doc => {
    doc.claims.forEach(claim => {
      if (claim.email !== email) {
        return;
      }
      if (claim.status === 'confirmed') {
        confirmed += 1;
      } else if (claim.status === 'pending') {
        pending += 1;
      }
      claims.push({
        id: claim.id,
        activity: claim.activity,
        date: claim.date,
        start: claim.start,
        status: claim.status,
        denyReason: claim.denyReason,
        lessonTitle: claim.lessonTitle,
        weekStart: doc.weekStart,
      });
    });
  });
  claims.sort((a, b) =>
    a.date === b.date ? a.start.localeCompare(b.start) : a.date.localeCompare(b.date)
  );
  return {
    confirmedHours: hoursFromHalves(confirmed),
    pendingHours: hoursFromHalves(pending),
    claims,
  };
};

export const presentBoard = (
  doc: WeekDoc | null,
  weekStart: string,
  now: Date,
  email: string | null,
  seasonDocs: WeekDoc[]
): BoardView => {
  const week = doc ?? emptyWeek(weekStart);
  const days = visibleDays(weekStart, now);
  const coverage = ACTIVITIES.filter(activity => activity.board === 'coverage').map(
    activity => buildActivity(week, activity.id, days, now, email)
  );
  const requests = ACTIVITIES.filter(activity => activity.board === 'request').map(
    activity => buildActivity(week, activity.id, days, now, email)
  );
  return {
    weekStart,
    days,
    prevWeek: adjacentWeek(weekStart, -1, now),
    nextWeek: adjacentWeek(weekStart, 1, now),
    coverage,
    requests,
    leaderboard: leaderboardFrom(seasonDocs),
    mine: email ? mineFrom(seasonDocs, email) : null,
  };
};

export const applySignup = (
  doc: WeekDoc,
  input: SignupInput,
  now: Date,
  ids: () => string
): Mutation<Claim[]> => {
  const activity = ACTIVITY_BY_ID[input.activity];
  if (!activity) {
    return empty(400, 'Choose a class or activity.');
  }
  const name = cleanText(input.name, MAX_NAME);
  const family = cleanText(input.family, MAX_NAME) || name;
  const typedEmail = normalizeEmail(input.email);
  if (!name) {
    return empty(400, 'Your name is required.');
  }
  if (typedEmail && !emailOk(typedEmail)) {
    return empty(400, 'That email is not valid.');
  }
  const email = typedEmail || identityForName(name);
  if (!input.slots.length || input.slots.length > MAX_SIGNUP_SLOTS) {
    return empty(400, 'Choose at least one half hour, up to 8 at a time.');
  }

  let lessonSource = input.lessonSource;
  let lessonTitle = cleanText(input.lessonTitle, MAX_LESSON);
  if (activity.needsLesson) {
    if (lessonSource !== 'hub' && lessonSource !== 'bring') {
      return empty(400, 'Choose hub curriculum or a lesson you are bringing.');
    }
    if (lessonSource === 'bring' && !lessonTitle) {
      return empty(400, 'Name the preapproved lesson you are bringing.');
    }
    if (lessonSource === 'hub') {
      lessonTitle = '';
    }
  } else {
    lessonSource = null;
    lessonTitle = '';
  }

  const seen = new Set<string>();
  const created: Claim[] = [];
  const nextClaims = doc.claims.slice();
  const createdAt = now.toISOString();

  for (const slot of input.slots) {
    const date = slot.date;
    const start = slot.start;
    const key = slotKey(date, start);
    if (seen.has(key)) {
      return empty(400, 'Each half hour only needs to be selected once.');
    }
    seen.add(key);
    if (signupTooSoon(date, now)) {
      return empty(400, 'Signups open the day after tomorrow.');
    }
    if (
      !isIsoDate(date) ||
      !activity.starts.includes(start) ||
      slotEnded(date, start, now)
    ) {
      return empty(400, 'That half hour is no longer open.');
    }
    if (mondayKey(date) !== doc.weekStart) {
      return empty(400, 'Sign up for one week at a time.');
    }
    const already = nextClaims.some(
      claim =>
        claim.email === email &&
        claim.activity === activity.id &&
        claim.date === date &&
        claim.start === start &&
        occupiesSpot(claim.status)
    );
    if (already) {
      return empty(400, 'You already have that half hour.');
    }
    if (activity.spots !== null) {
      const filled = nextClaims.filter(
        claim =>
          claim.activity === activity.id &&
          claim.date === date &&
          claim.start === start &&
          claim.status === 'confirmed'
      ).length;
      if (filled >= activity.spots) {
        return empty(409, 'That spot was just taken. Choose another half hour.');
      }
    }
    const claim: Claim = {
      id: ids(),
      activity: activity.id,
      date,
      start,
      name,
      email,
      family,
      lessonSource,
      lessonTitle,
      status: activity.board === 'coverage' ? 'confirmed' : 'pending',
      cancelToken: ids(),
      createdAt,
      reviewedAt: null,
      denyReason: '',
    };
    nextClaims.push(claim);
    created.push(claim);
  }

  return { ok: true, doc: { ...doc, claims: nextClaims }, value: created };
};

export const applyReview = (
  doc: WeekDoc,
  claimId: string,
  decision: 'approve' | 'deny',
  reason: string,
  now: Date
): Mutation<Claim> => {
  const index = doc.claims.findIndex(claim => claim.id === claimId);
  if (index < 0) {
    return empty(404, 'That signup is no longer on this week.');
  }
  const claim = doc.claims[index];
  const next: Claim = {
    ...claim,
    status: decision === 'approve' ? 'confirmed' : 'denied',
    reviewedAt: now.toISOString(),
    denyReason: decision === 'deny' ? cleanText(reason, MAX_REASON) : '',
  };
  const claims = doc.claims.slice();
  claims[index] = next;
  return { ok: true, doc: { ...doc, claims }, value: next };
};

export const applyCancel = (
  doc: WeekDoc,
  claimId: string,
  token: string,
  now: Date
): Mutation<Claim> => {
  const claim = doc.claims.find(item => item.id === claimId);
  if (!claim || claim.cancelToken !== token) {
    return empty(403, 'That cancellation link does not match this signup.');
  }
  if (slotEnded(claim.date, claim.start, now)) {
    return empty(400, 'That half hour has already ended.');
  }
  return {
    ok: true,
    doc: {
      ...doc,
      claims: doc.claims.filter(item => item.id !== claimId),
    },
    value: claim,
  };
};

export const presentReview = (doc: WeekDoc, now: Date): ReviewClaim[] => {
  const today = zonedClock(now).isoDate;
  return doc.claims
    .map(claim => ({
      id: claim.id,
      weekStart: doc.weekStart,
      activity: claim.activity,
      date: claim.date,
      start: claim.start,
      name: claim.name,
      email: claim.email,
      family: claim.family,
      lessonSource: claim.lessonSource,
      lessonTitle: claim.lessonTitle,
      status: claim.status,
      denyReason: claim.denyReason,
      createdAt: claim.createdAt,
      past: claim.date < today || slotEnded(claim.date, claim.start, now),
    }))
    .sort((a, b) => {
      if (a.status !== b.status) {
        if (a.status === 'pending') return -1;
        if (b.status === 'pending') return 1;
      }
      return a.date === b.date
        ? a.start.localeCompare(b.start)
        : a.date.localeCompare(b.date);
    });
};

export const measureStore = (
  objects: Array<{ key: string; size: number }>,
  measuredAt: string
): StorageReport => {
  let bytes = 0;
  let largest = 0;
  objects.forEach(object => {
    bytes += object.size;
    if (object.size > largest) {
      largest = object.size;
    }
  });
  const percent = Math.min(100, (bytes / STORAGE_BUDGET_BYTES) * 100);
  return {
    bytes,
    objects: objects.length,
    largest,
    budgetBytes: STORAGE_BUDGET_BYTES,
    percent,
    measuredAt,
    limits: PLATFORM_LIMITS,
  };
};

export const publicClaim = (claim: Claim) => ({
  id: claim.id,
  cancelToken: claim.cancelToken,
  activity: claim.activity,
  date: claim.date,
  start: claim.start,
  status: claim.status,
  weekStart: mondayOfWeek(claim.date),
});

export const mondayKey = (date: string): string => mondayOfWeek(date);
