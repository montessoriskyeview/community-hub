import {
  directorCancelMessage,
  directorScreeningMessage,
  directorSignupMessage,
} from './notice';
import { isIsoDate, isWeekMonday } from './time';
import {
  Mutation,
  applyCancel,
  applyReview,
  applyScreening,
  applySignup,
  emptyWeek,
  leaderboardFrom,
  measureStore,
  mondayKey,
  parseWeek,
  presentBoard,
  presentReview,
  publicClaim,
} from './model';
import { TeachStore, byteLength } from './store';
import { ReviewClaim, SignupInput, WeekDoc } from './types';

export interface TeachEnv {
  adminSecret?: string | undefined;
  notify?: ((text: string) => Promise<void> | void) | undefined;
}

const notifyQuietly = async (env: TeachEnv, text: string): Promise<void> => {
  if (!env.notify || !text) {
    return;
  }
  try {
    await env.notify(text);
  } catch (error) {
    console.error('Director notice failed', error);
  }
};

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });

export const secretsMatch = (given: string, expected: string): boolean => {
  const length = Math.max(given.length, expected.length, 1);
  let mismatch = given.length === expected.length ? 0 : 1;
  for (let index = 0; index < length; index += 1) {
    const left = index < given.length ? given.charCodeAt(index) : 0;
    const right = index < expected.length ? expected.charCodeAt(index) : 0;
    if (left !== right) {
      mismatch += 1;
    }
  }
  return mismatch === 0;
};

const authorize = (req: Request, env: TeachEnv): Response | null => {
  if (!env.adminSecret) {
    return json(503, { error: 'Director access is not configured.' });
  }
  const given = req.headers.get('x-teach-admin') ?? '';
  if (!secretsMatch(given, env.adminSecret)) {
    return json(401, { error: 'That director password is not right.' });
  }
  return null;
};

const readWeeks = async (store: TeachStore) => {
  const listed = await store.list();
  const docs = [];
  for (const item of listed) {
    if (!item.key.startsWith('week/')) {
      continue;
    }
    const stored = await store.get(item.key);
    if (!stored) {
      continue;
    }
    docs.push(parseWeek(stored.value, item.key.slice('week/'.length)));
  }
  return docs;
};

const updateWeek = async <T>(
  store: TeachStore,
  weekStart: string,
  mutate: (doc: WeekDoc) => Mutation<T>
): Promise<Mutation<T>> => {
  const key = `week/${weekStart}`;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await store.get(key);
    const doc = current ? parseWeek(current.value, weekStart) : emptyWeek(weekStart);
    const result = mutate(doc);
    if (!result.ok) {
      return result;
    }
    const wrote = await store.set(
      key,
      JSON.stringify(result.doc),
      current ? current.etag : null
    );
    if (wrote) {
      return result;
    }
  }
  return {
    ok: false,
    error: 'Someone else updated this week. Please try again.',
    status: 409,
  };
};

const createId = (): string => {
  const webCrypto = globalThis.crypto;
  if (webCrypto && typeof webCrypto.randomUUID === 'function') {
    return webCrypto.randomUUID();
  }
  const bytes = `${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;
  return `${bytes.slice(0, 8)}-${bytes.slice(8, 12)}-4${bytes.slice(13, 16)}-a${bytes.slice(16, 19)}-${bytes.slice(19, 31)}`;
};

const asSignup = (body: Record<string, unknown>): SignupInput => ({
  name: String(body.name ?? ''),
  email: String(body.email ?? ''),
  family: String(body.family ?? ''),
  activity: body.activity as SignupInput['activity'],
  lessonSource:
    body.lessonSource === 'hub' || body.lessonSource === 'bring'
      ? body.lessonSource
      : null,
  lessonTitle: String(body.lessonTitle ?? ''),
  slots: Array.isArray(body.slots)
    ? body.slots.map(slot => {
        const record = slot as { date?: unknown; start?: unknown };
        return {
          date: String(record?.date ?? ''),
          start: String(record?.start ?? ''),
        };
      })
    : [],
});

const measure = async (store: TeachStore, now: Date) => {
  const listed = await store.list();
  const objects = [];
  for (const item of listed) {
    if (item.size > 0) {
      objects.push(item);
      continue;
    }
    const stored = await store.get(item.key);
    objects.push({
      key: item.key,
      size: stored ? byteLength(stored.value) : 0,
    });
  }
  return measureStore(objects, now.toISOString());
};

export const handleTeachRequest = async (
  req: Request,
  store: TeachStore,
  env: TeachEnv,
  now: Date = new Date()
): Promise<Response> => {
  const url = new URL(req.url);
  const op = url.searchParams.get('op') ?? '';

  if (req.method === 'GET' && (op === 'board' || op === 'leaderboard')) {
    const docs = await readWeeks(store);
    if (op === 'leaderboard') {
      return json(200, { leaderboard: leaderboardFrom(docs) });
    }
    const week = url.searchParams.get('week') ?? '';
    if (!isWeekMonday(week)) {
      return json(400, { error: 'Choose a school week.' });
    }
    const email = (url.searchParams.get('email') ?? '').trim().toLowerCase();
    const doc = docs.find(item => item.weekStart === week) ?? null;
    return json(
      200,
      presentBoard(doc, week, now, email || null, docs)
    );
  }

  if (req.method === 'GET' && op === 'review') {
    const denied = authorize(req, env);
    if (denied) {
      return denied;
    }
    const week = url.searchParams.get('week') ?? '';
    if (!isWeekMonday(week)) {
      return json(400, { error: 'Choose a school week.' });
    }
    const docs = await readWeeks(store);
    const doc = docs.find(item => item.weekStart === week) ?? emptyWeek(week);
    const earlierPending: ReviewClaim[] = docs
      .filter(item => item.weekStart < week)
      .flatMap(item => presentReview(item, now))
      .filter(claim => claim.status === 'pending');
    return json(200, {
      weekStart: week,
      claims: presentReview(doc, now),
      earlierPending,
    });
  }

  if (req.method === 'GET' && op === 'storage') {
    const denied = authorize(req, env);
    if (denied) {
      return denied;
    }
    return json(200, await measure(store, now));
  }

  if (req.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return json(400, { error: 'The signup could not be read.' });
    }
    if (!body || typeof body !== 'object') {
      return json(400, { error: 'The signup could not be read.' });
    }

    if (body.op === 'screen') {
      const result = applyScreening(
        {
          name: String(body.name ?? ''),
          phone: String(body.phone ?? ''),
          email: String(body.email ?? ''),
          experience: String(body.experience ?? ''),
          ages: String(body.ages ?? ''),
          availability: String(body.availability ?? ''),
        },
        now,
        createId()
      );
      if (!result.ok) {
        return json(result.status, { error: result.error });
      }
      const wrote = await store.set(
        `screen/${result.record.id}`,
        JSON.stringify(result.record),
        null
      );
      if (!wrote) {
        return json(409, { error: 'Please try that again.' });
      }
      await notifyQuietly(env, directorScreeningMessage(result.record));
      return json(200, { id: result.record.id });
    }

    if (body.op === 'signup') {
      const input = asSignup(body);
      const first = input.slots[0];
      if (!first?.date || !isIsoDate(first.date)) {
        return json(400, { error: 'Choose at least one half hour.' });
      }
      const weekStart = mondayKey(first.date);
      const result = await updateWeek(store, weekStart, doc =>
        applySignup(doc, input, now, createId)
      );
      if (!result.ok) {
        return json(result.status, { error: result.error });
      }
      await notifyQuietly(env, directorSignupMessage(result.value));
      return json(200, { claims: result.value.map(publicClaim) });
    }

    if (body.op === 'cancel') {
      const weekStart = String(body.weekStart ?? '');
      if (!isWeekMonday(weekStart)) {
        return json(400, { error: 'That signup week is not valid.' });
      }
      const result = await updateWeek(store, weekStart, doc =>
        applyCancel(doc, String(body.claimId ?? ''), String(body.token ?? ''), now)
      );
      if (!result.ok) {
        return json(result.status, { error: result.error });
      }
      await notifyQuietly(env, directorCancelMessage(result.value));
      return json(200, { cancelled: true });
    }

    if (body.op === 'review') {
      const denied = authorize(req, env);
      if (denied) {
        return denied;
      }
      const weekStart = String(body.weekStart ?? '');
      const decision = body.decision === 'approve' ? 'approve' : body.decision === 'deny' ? 'deny' : '';
      if (!isWeekMonday(weekStart) || !decision) {
        return json(400, { error: 'Choose approve or deny for a school week.' });
      }
      const result = await updateWeek(store, weekStart, doc =>
        applyReview(doc, String(body.claimId ?? ''), decision, String(body.reason ?? ''), now)
      );
      if (!result.ok) {
        return json(result.status, { error: result.error });
      }
      return json(200, { claim: presentReview(result.doc, now).find(item => item.id === String(body.claimId)) });
    }

    return json(400, { error: 'That request is not supported.' });
  }

  return json(405, { error: 'That request is not supported.' });
};
