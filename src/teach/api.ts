import { BoardView, CreatedClaim, ReviewClaim, ScreeningInput, StorageReport, LeaderboardEntry, ActivityId, LessonSource, SignupSlot } from './types';

const endpoint = '/api/teach';

const readError = async (response: Response): Promise<string> => {
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === 'string' && body.error) {
      return body.error;
    }
  } catch {
    // The body was empty or not JSON.
  }
  return 'The signup service did not respond.';
};

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${endpoint}${path}`, {
    ...init,
    headers: {
      accept: 'application/json',
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return (await response.json()) as T;
};

export const fetchBoard = (week: string, email: string): Promise<BoardView> => {
  const params = new URLSearchParams({ op: 'board', week });
  if (email) {
    params.set('email', email);
  }
  return request<BoardView>(`?${params.toString()}`);
};

export const fetchLeaderboard = (): Promise<{ leaderboard: LeaderboardEntry[] }> =>
  request('/?op=leaderboard');

export const submitSignup = (input: {
  name: string;
  email: string;
  family: string;
  activity: ActivityId;
  lessonSource: LessonSource | null;
  lessonTitle: string;
  slots: SignupSlot[];
}): Promise<{ claims: CreatedClaim[] }> =>
  request('', {
    method: 'POST',
    body: JSON.stringify({ op: 'signup', ...input }),
  });

export const submitScreening = (
  input: ScreeningInput
): Promise<{ id: string }> =>
  request('', {
    method: 'POST',
    body: JSON.stringify({ op: 'screen', ...input }),
  });

export const cancelSignup = (input: {
  claimId: string;
  token: string;
  weekStart: string;
}): Promise<{ cancelled: boolean }> =>
  request('', {
    method: 'POST',
    body: JSON.stringify({ op: 'cancel', ...input }),
  });

const adminHeaders = (secret: string): HeadersInit => ({
  'x-teach-admin': secret,
});

export const fetchReview = (
  week: string,
  secret: string
): Promise<{ weekStart: string; claims: ReviewClaim[]; earlierPending: ReviewClaim[] }> =>
  request(`?op=review&week=${encodeURIComponent(week)}`, {
    headers: adminHeaders(secret),
  });

export const submitReview = (
  secret: string,
  input: {
    claimId: string;
    weekStart: string;
    decision: 'approve' | 'deny';
    reason: string;
  }
): Promise<{ claim: ReviewClaim | undefined }> =>
  request('', {
    method: 'POST',
    headers: adminHeaders(secret),
    body: JSON.stringify({ op: 'review', ...input }),
  });

export const fetchStorage = (secret: string): Promise<StorageReport> =>
  request('?op=storage', { headers: adminHeaders(secret) });
