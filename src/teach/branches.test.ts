import { handleTeachRequest } from './handler';
import {
  applyCancel,
  applyReview,
  applySignup,
  cleanText,
  emptyWeek,
  identityForName,
  leaderboardFrom,
  mineFrom,
  parseWeek,
  presentBoard,
  validateScreening,
} from './model';
import { directorSignupMessage } from './notice';
import { nextSmtpWrite, smtpResponseDone } from './plain-email';
import { MemoryTeachStore, byteLength } from './store';
import {
  addDays,
  adjacentWeek,
  defaultWeekStart,
  formatHours,
  isIsoDate,
  reviewWeekShift,
  schoolWeekMonday,
  slotEnded,
  zonedClock,
} from './time';
import { Claim, SignupInput, WeekDoc } from './types';
import {
  dropCancelToken,
  loadAdminSecret,
  loadCancelTokens,
  loadScreenedBefore,
  loadTeachEmail,
  loadTeachName,
  saveAdminSecret,
  saveCancelToken,
  saveScreenedBefore,
  saveTeachEmail,
  saveTeachName,
} from './browser';

const now = new Date('2026-12-14T16:00:00Z');
const slot = { date: '2026-12-16', start: '09:00' };

const signupInput = (overrides: Partial<SignupInput> = {}): SignupInput => ({
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  family: 'Lovelace',
  activity: 'preschool',
  lessonSource: 'hub',
  lessonTitle: '',
  slots: [slot],
  ...overrides,
});

const claim = (overrides: Partial<Claim> = {}): Claim => ({
  id: 'claim-1',
  activity: 'preschool',
  date: '2026-12-16',
  start: '09:00',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  family: 'Lovelace',
  lessonSource: 'hub',
  lessonTitle: '',
  status: 'pending',
  cancelToken: 'token-1',
  createdAt: now.toISOString(),
  reviewedAt: null,
  denyReason: '',
  ...overrides,
});

const weekWith = (claims: Claim[]): WeekDoc => ({
  weekStart: '2026-12-14',
  claims,
});

describe('teach text, weeks, and hours', () => {
  it('cleans control characters and rejects a non-string', () => {
    expect(cleanText(null, 20)).toBe('');
    expect(cleanText('Ada\u0000 Lovelace', 80)).toBe('Ada Lovelace');
    expect(identityForName('  Ada  ')).toBe('name:ada');
  });

  it('covers weekend weeks, ended slots, invalid dates, and the season edges', () => {
    expect(schoolWeekMonday('2026-12-13')).toBe('2026-12-14');
    expect(schoolWeekMonday('2026-12-19')).toBe('2026-12-21');
    expect(slotEnded('2026-12-13', '09:00', now)).toBe(true);
    expect(slotEnded('2026-12-20', '09:00', now)).toBe(false);
    expect(slotEnded('2026-12-14', '07:00', now)).toBe(true);
    expect(slotEnded('2026-12-14', '09:00', now)).toBe(false);
    expect(isIsoDate('2026-02-31')).toBe(false);
    expect(isIsoDate('not-a-date')).toBe(false);
    expect(isIsoDate('2026-12-14')).toBe(true);
    expect(reviewWeekShift('2026-12-14', -1)).toBeNull();
    expect(reviewWeekShift('2027-06-21', 1)).toBeNull();
    expect(defaultWeekStart(new Date('2027-07-01T16:00:00Z'))).toBeNull();
    expect(defaultWeekStart(new Date('2026-12-01T16:00:00Z'))).toBe('2026-12-14');
    expect(adjacentWeek('2026-12-07', -1, now)).toBeNull();
    expect(formatHours(1)).toBe('1 hour');
    expect(formatHours(2)).toBe('2 hours');
    expect(formatHours(1.5)).toBe('1.5 hours');
    expect(addDays('2026-12-14', 2)).toBe('2026-12-16');
  });

  it('treats an hour of 24 as midnight and a missing weekday as Sunday', () => {
    const spy = jest
      .spyOn(Intl.DateTimeFormat.prototype, 'formatToParts')
      .mockReturnValue([
        { type: 'year', value: '2026' },
        { type: 'month', value: '12' },
        { type: 'day', value: '14' },
        { type: 'hour', value: '24' },
        { type: 'minute', value: '05' },
        { type: 'weekday', value: 'Nope' },
      ] as Intl.DateTimeFormatPart[]);

    expect(zonedClock(now)).toMatchObject({ isoDate: '2026-12-14', minutes: 5, weekday: 0 });
    spy.mockRestore();
  });
});

describe('teach signup rules', () => {
  const screening = {
    name: 'Ada Lovelace',
    phone: '(702) 555-0100',
    email: 'ada@example.com',
    experience: 'Homeschool parent',
    ages: 'Preschool-aged',
    availability: 'Tuesday mornings',
  };

  it('rejects each missing screening answer and a short phone', () => {
    expect(validateScreening({ ...screening, name: '   ' }).ok).toBe(false);
    expect(validateScreening({ ...screening, phone: '123' }).ok).toBe(false);
    expect(validateScreening({ ...screening, email: 'not-an-email' }).ok).toBe(false);
    expect(validateScreening({ ...screening, experience: '' }).ok).toBe(false);
    expect(validateScreening({ ...screening, ages: '' }).ok).toBe(false);
    expect(validateScreening({ ...screening, availability: '' }).ok).toBe(false);
    expect(validateScreening(screening).ok).toBe(true);
  });

  it('rejects a bad class, name, email, slot list, duplicate, other week, and a taken half hour', () => {
    const doc = emptyWeek('2026-12-14');
    expect(applySignup(doc, signupInput({ activity: 'nope' as SignupInput['activity'] }), now, () => 'id').ok).toBe(false);
    expect(applySignup(doc, signupInput({ name: ' ' }), now, () => 'id').ok).toBe(false);
    expect(applySignup(doc, signupInput({ email: 'ada' }), now, () => 'id').ok).toBe(false);
    expect(applySignup(doc, signupInput({ slots: [] }), now, () => 'id').ok).toBe(false);
    expect(
      applySignup(
        doc,
        signupInput({
          slots: Array.from({ length: 9 }, (_, index) => ({
            date: '2026-12-16',
            start: `09:${String(index).padStart(2, '0')}`,
          })),
        }),
        now,
        () => 'id'
      ).ok
    ).toBe(false);
    expect(
      applySignup(doc, signupInput({ slots: [slot, slot] }), now, () => 'id').ok
    ).toBe(false);
    expect(
      applySignup(doc, signupInput({ lessonSource: null }), now, () => 'id').ok
    ).toBe(false);
    expect(
      applySignup(
        doc,
        signupInput({ lessonSource: 'bring', lessonTitle: '' }),
        now,
        () => 'id'
      ).ok
    ).toBe(false);
    expect(
      applySignup(
        doc,
        signupInput({ slots: [{ date: '2026-12-23', start: '09:00' }] }),
        now,
        () => 'id'
      ).ok
    ).toBe(false);
    expect(
      applySignup(
        doc,
        signupInput({ slots: [{ date: '2026-02-31', start: '09:00' }] }),
        now,
        () => 'id'
      ).ok
    ).toBe(false);
    const taken = weekWith([claim()]);
    expect(applySignup(taken, signupInput(), now, () => 'id').ok).toBe(false);
    const full = weekWith([
      claim({ id: 'a', email: 'one@example.com' }),
      claim({ id: 'b', email: 'two@example.com' }),
    ]);
    const third = applySignup(
      full,
      signupInput({ email: 'three@example.com', name: 'Third Parent' }),
      now,
      () => 'id'
    );
    expect(third.ok).toBe(false);
  });

  it('clears a hub lesson title, drops a lesson on free time, and reads a broken week', () => {
    const created = applySignup(emptyWeek('2026-12-14'), signupInput({ lessonTitle: 'Keep' }), now, () => 'id');
    expect(created.ok && created.value[0].lessonTitle).toBe('');
    const free = applySignup(
      emptyWeek('2026-12-14'),
      signupInput({
        activity: 'free-time',
        lessonSource: 'bring',
        lessonTitle: 'Outside',
        slots: [{ date: '2026-12-16', start: '13:00' }],
      }),
      now,
      () => 'id'
    );
    expect(free.ok && free.value[0].lessonSource).toBeNull();
    expect(parseWeek('{', '2026-12-14').claims).toEqual([]);
    expect(parseWeek('{"claims":"nope"}', '2026-12-14').claims).toEqual([]);
    expect(parseWeek('{"claims":[null,{"id":1}]}', '2026-12-14').claims).toEqual([]);
  });

  it('sorts contribution hours, skips other families, and reviews or cancels a claim', () => {
    const docs = [
      weekWith([
        claim({ status: 'confirmed', family: 'Nguyen' }),
        claim({ id: 'denied', status: 'denied', family: 'Nguyen' }),
        claim({ id: 'other', email: 'sam@example.com', family: 'Diaz', status: 'confirmed' }),
      ]),
    ];
    expect(leaderboardFrom(docs).map(entry => entry.family)).toEqual(['Diaz', 'Nguyen']);
    expect(mineFrom(docs, 'ada@example.com').pendingHours).toBe(0);
    expect(mineFrom(docs, 'ada@example.com').confirmedHours).toBe(0.5);
    const board = presentBoard(docs[0], '2026-12-14', now, null, docs);
    expect(board.mine).toBeNull();
    expect(directorSignupMessage([])).toBe('');

    const missing = applyReview(emptyWeek('2026-12-14'), 'gone', 'deny', 'Full', now);
    expect(missing.ok).toBe(false);
    const denied = applyReview(weekWith([claim()]), 'claim-1', 'deny', 'Full', now);
    expect(denied.ok && denied.value.status).toBe('denied');
    const badToken = applyCancel(weekWith([claim()]), 'claim-1', 'wrong', now);
    expect(badToken.ok).toBe(false);
    const ended = applyCancel(
      weekWith([claim({ date: '2026-12-13' })]),
      'claim-1',
      'token-1',
      now
    );
    expect(ended.ok).toBe(false);
  });
});

describe('teach store bytes', () => {
  it('counts ascii, two-byte, three-byte, and emoji characters', () => {
    expect(byteLength('A')).toBe(1);
    expect(byteLength('é')).toBe(2);
    expect(byteLength('你')).toBe(3);
    expect(byteLength('😀')).toBe(4);
  });

  it('refuses an insert when the key exists and a write when the etag changed', async () => {
    const store = new MemoryTeachStore();
    expect(await store.get('missing')).toBeNull();
    expect(await store.set('week/1', '{}', 'stale')).toBe(false);
    expect(await store.set('week/1', '{}', null)).toBe(true);
    expect(await store.set('week/1', '{}', null)).toBe(false);
    const current = await store.get('week/1');
    expect(await store.set('week/1', '{"claims":[]}', current?.etag ?? '')).toBe(true);
  });
});

describe('teach browser storage', () => {
  const storageDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
  const sessionDescriptor = Object.getOwnPropertyDescriptor(window, 'sessionStorage');

  afterEach(() => {
    if (storageDescriptor) {
      Object.defineProperty(window, 'localStorage', storageDescriptor);
    }
    if (sessionDescriptor) {
      Object.defineProperty(window, 'sessionStorage', sessionDescriptor);
    }
  });

  it('keeps memory copies when storage throws, and ignores a broken token list', () => {
    const blocked = {
      get() {
        throw new Error('blocked');
      },
    };
    Object.defineProperty(window, 'localStorage', blocked);
    Object.defineProperty(window, 'sessionStorage', blocked);

    saveTeachEmail('ada@example.com');
    saveTeachName('Ada');
    expect(loadTeachEmail()).toBe('ada@example.com');
    expect(loadTeachName()).toBe('Ada');
    saveCancelToken('claim-1', 'token-1', '2026-12-14');
    expect(loadCancelTokens()['claim-1']).toEqual({
      token: 'token-1',
      weekStart: '2026-12-14',
    });
    dropCancelToken('claim-1');
    expect(loadCancelTokens()['claim-1']).toBeUndefined();
    saveAdminSecret('secret');
    expect(loadAdminSecret()).toBe('secret');
    saveAdminSecret('');
    expect(loadAdminSecret()).toBe('');
    expect(loadScreenedBefore()).toBe(false);
  });

  it('returns an empty token list when the stored value is not JSON', () => {
    window.localStorage.getItem = jest.fn((key: string) =>
      key === 'msv-teach-tokens' ? '{' : null
    );
    expect(loadCancelTokens()).toEqual({});
    window.localStorage.setItem = jest.fn(() => {
      throw new Error('quota');
    });
    saveScreenedBefore();
    expect(loadScreenedBefore()).toBe(false);
  });
});

describe('teach request edges', () => {
  const post = (body: unknown, secret?: string) =>
    handleTeachRequest(
      new Request('https://hub.test/api/teach', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(secret ? { 'x-teach-admin': secret } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      new MemoryTeachStore(),
      { adminSecret: 'director-secret' },
      now
    );

  it('rejects a bad method, unreadable JSON, a null body, and an unknown action', async () => {
    const method = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=board', { method: 'PUT' }),
      new MemoryTeachStore(),
      {},
      now
    );
    expect(method.status).toBe(405);

    const broken = await handleTeachRequest(
      new Request('https://hub.test/api/teach', { method: 'POST', body: '{' }),
      new MemoryTeachStore(),
      {},
      now
    );
    expect(broken.status).toBe(400);

    const empty = await post(null);
    expect(empty.status).toBe(400);

    const unknown = await post({ op: 'nope' });
    expect(unknown.status).toBe(400);
  });

  it('requires a school week, lists contribution hours, and reviews an empty week', async () => {
    const store = new MemoryTeachStore();
    const board = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=board&week=Tuesday'),
      store,
      {},
      now
    );
    expect(board.status).toBe(400);

    const hours = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=leaderboard'),
      store,
      {},
      now
    );
    expect(hours.status).toBe(200);

    const review = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=review&week=2026-12-14', {
        headers: { 'x-teach-admin': 'director-secret' },
      }),
      store,
      { adminSecret: 'director-secret' },
      now
    );
    expect(review.status).toBe(200);
    const reviewBody = (await review.json()) as { claims: unknown[] };
    expect(reviewBody.claims).toEqual([]);

    const badReview = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=review&week=Tuesday', {
        headers: { 'x-teach-admin': 'director-secret' },
      }),
      store,
      { adminSecret: 'director-secret' },
      now
    );
    expect(badReview.status).toBe(400);
  });

  it('skips non-week keys, measures an empty object, and stops when a write keeps failing', async () => {
    const store = {
      async get(key: string) {
        if (key === 'week/2026-12-14') {
          return null;
        }
        return { value: 'abc', etag: '1' };
      },
      async set() {
        return false;
      },
      async list() {
        return [
          { key: 'note', size: 0 },
          { key: 'week/2026-12-14', size: 1 },
        ];
      },
    };
    const storage = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=storage', {
        headers: { 'x-teach-admin': 'director-secret' },
      }),
      store,
      { adminSecret: 'director-secret' },
      now
    );
    expect(storage.status).toBe(200);

    const conflict = await handleTeachRequest(
      new Request('https://hub.test/api/teach', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          op: 'signup',
          ...signupInput(),
        }),
      }),
      store,
      {},
      now
    );
    expect(conflict.status).toBe(409);
  });

  it('asks for a half hour, a valid cancel week, and an approve or deny choice', async () => {
    const missingSlot = await post({
      op: 'signup',
      ...signupInput(),
      slots: [{ date: '', start: '09:00' }],
    });
    expect(missingSlot.status).toBe(400);

    const badCancel = await post({
      op: 'cancel',
      claimId: 'claim-1',
      token: 'token-1',
      weekStart: 'Tuesday',
    });
    expect(badCancel.status).toBe(400);

    const badDecision = await post(
      { op: 'review', claimId: 'claim-1', weekStart: '2026-12-14', decision: 'maybe' },
      'director-secret'
    );
    expect(badDecision.status).toBe(400);
  });

  it('builds an id without randomUUID and retries a screening id that is already stored', async () => {
    const random = jest.spyOn(Math, 'random').mockReturnValue(0.123456789012345);
    const store = new MemoryTeachStore();
    const body = JSON.stringify({
      op: 'screen',
      name: 'Ada Lovelace',
      phone: '7025550100',
      email: 'ada@example.com',
      experience: 'Homeschool parent',
      ages: 'Preschool-aged',
      availability: 'Tuesday mornings',
    });
    const request = () =>
      handleTeachRequest(
        new Request('https://hub.test/api/teach', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body,
        }),
        store,
        {},
        now
      );
    try {
      expect((await request()).status).toBe(200);
      expect((await request()).status).toBe(409);
    } finally {
      random.mockRestore();
    }
  });
});

describe('mail reply parsing', () => {
  it('waits for a final reply code and reports a refusal', () => {
    expect(smtpResponseDone('')).toBe(false);
    expect(smtpResponseDone('250-PIPELINING\r\n')).toBe(false);
    expect(smtpResponseDone('250 OK\r\n')).toBe(true);
    expect(nextSmtpWrite('no', ['QUIT\r\n'], 0).error).toBe('Mail server did not answer.');
    expect(nextSmtpWrite('550 no\r\n', ['QUIT\r\n'], 0).error).toMatch(/550/);
    expect(nextSmtpWrite('250 OK\r\n', ['QUIT\r\n'], 1)).toEqual({ step: 1, done: true });
    expect(nextSmtpWrite('250 OK\r\n', [], 0)).toEqual({ step: 0, done: true });
  });
});
