import { handleTeachRequest } from './handler';
import { MemoryTeachStore } from './store';
import { defaultWeekStart, visibleDays, zonedClock } from './time';

const sundayEvening = new Date('2026-12-14T03:30:00Z');
const mondayMorning = new Date('2026-12-14T16:00:00Z');
const wednesdayMidMorning = new Date('2026-12-16T18:15:00Z');
const fridayAfterClose = new Date('2026-12-19T00:05:00Z');

const signup = (
  store: MemoryTeachStore,
  body: Record<string, unknown>,
  now: Date,
  secret?: string
) =>
  handleTeachRequest(
    new Request('https://hub.test/api/teach', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(secret ? { 'x-teach-admin': secret } : {}),
      },
      body: JSON.stringify(body),
    }),
    store,
    { adminSecret: secret ? 'director-secret' : undefined },
    now
  );

describe('teaching weeks', () => {
  it('opens on the coming Monday when today is Sunday night', () => {
    expect(zonedClock(sundayEvening).isoDate).toBe('2026-12-13');
    expect(defaultWeekStart(sundayEvening)).toBe('2026-12-14');
    expect(visibleDays('2026-12-14', sundayEvening)).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
    ]);
  });

  it('hides past days and half hours that have already ended', () => {
    expect(visibleDays('2026-12-14', wednesdayMidMorning)).toEqual([
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
    ]);
  });

  it('moves to the next week after Friday afternoon', () => {
    expect(defaultWeekStart(fridayAfterClose)).toBe('2026-12-21');
    expect(visibleDays('2026-12-14', fridayAfterClose)).toEqual([]);
  });
});

describe('teaching signups', () => {
  const coverageSlot = { date: '2026-12-14', start: '09:00' };
  const person = {
    name: 'Alex Patel',
    email: 'alex@example.com',
    family: 'Patel',
    lessonSource: 'hub',
    lessonTitle: '',
  };

  it('confirms a class spot and keeps emails off the public board', async () => {
    const store = new MemoryTeachStore();
    const created = await signup(
      store,
      { op: 'signup', ...person, activity: 'preschool', slots: [coverageSlot] },
      mondayMorning,
      'director-secret'
    );
    expect(created.status).toBe(200);
    const body = (await created.json()) as {
      claims: Array<{ status: string; cancelToken: string }>;
    };
    expect(body.claims[0].status).toBe('confirmed');

    const boardResponse = await handleTeachRequest(
      new Request(
        'https://hub.test/api/teach?op=board&week=2026-12-14&email=alex@example.com'
      ),
      store,
      {},
      mondayMorning
    );
    const text = await boardResponse.text();
    expect(text).not.toContain('alex@example.com');
    expect(text).not.toContain(body.claims[0].cancelToken);
    const board = JSON.parse(text) as {
      coverage: Array<{ id: string; cells: Array<{ filled: number; spots: number }> }>;
      leaderboard: Array<{ family: string; hours: number }>;
    };
    const preschool = board.coverage.find(item => item.id === 'preschool');
    expect(preschool?.cells[0]).toMatchObject({ filled: 1, spots: 2 });
    expect(board.leaderboard).toEqual([{ family: 'Patel', hours: 0.5 }]);
  });

  it('stops at two confirmed spots for a class', async () => {
    const store = new MemoryTeachStore();
    await signup(
      store,
      { op: 'signup', ...person, activity: 'preschool', slots: [coverageSlot] },
      mondayMorning
    );
    await signup(
      store,
      {
        op: 'signup',
        ...person,
        email: 'sam@example.com',
        family: 'Nguyen',
        activity: 'preschool',
        slots: [coverageSlot],
      },
      mondayMorning
    );
    const third = await signup(
      store,
      {
        op: 'signup',
        ...person,
        email: 'jo@example.com',
        family: 'Diaz',
        activity: 'preschool',
        slots: [coverageSlot],
      },
      mondayMorning
    );
    expect(third.status).toBe(409);
  });

  it('holds kindergarten until the director approves it', async () => {
    const store = new MemoryTeachStore();
    const secret = 'director-secret';
    const created = await signup(
      store,
      {
        op: 'signup',
        ...person,
        activity: 'kindergarten',
        lessonSource: 'bring',
        lessonTitle: 'Counting jars',
        slots: [coverageSlot, { date: '2026-12-15', start: '10:00' }],
      },
      mondayMorning,
      secret
    );
    const body = (await created.json()) as {
      claims: Array<{ id: string; status: string; weekStart: string }>;
    };
    expect(body.claims.every(claim => claim.status === 'pending')).toBe(true);

    const before = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=leaderboard'),
      store,
      { adminSecret: secret },
      mondayMorning
    );
    expect(await before.json()).toEqual({ leaderboard: [] });

    const approved = await signup(
      store,
      {
        op: 'review',
        claimId: body.claims[0].id,
        weekStart: body.claims[0].weekStart,
        decision: 'approve',
        reason: '',
      },
      mondayMorning,
      secret
    );
    expect(approved.status).toBe(200);

    const denied = await handleTeachRequest(
      new Request('https://hub.test/api/teach', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-teach-admin': secret,
        },
        body: JSON.stringify({
          op: 'review',
          claimId: body.claims[1].id,
          weekStart: body.claims[1].weekStart,
          decision: 'deny',
          reason: 'We already have coverage.',
        }),
      }),
      store,
      { adminSecret: secret },
      mondayMorning
    );
    expect(denied.status).toBe(200);

    const after = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=leaderboard'),
      store,
      {},
      mondayMorning
    );
    expect(await after.json()).toEqual({
      leaderboard: [{ family: 'Patel', hours: 0.5 }],
    });
  });

  it('rejects a director page without the password', async () => {
    const store = new MemoryTeachStore();
    const response = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=storage'),
      store,
      {},
      mondayMorning
    );
    expect(response.status).toBe(503);
    const withWrongPassword = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=review&week=2026-12-14', {
        headers: { 'x-teach-admin': 'nope' },
      }),
      store,
      { adminSecret: 'director-secret' },
      mondayMorning
    );
    expect(withWrongPassword.status).toBe(401);
  });

  it('reports signup bytes against the 10 MB budget', async () => {
    const store = new MemoryTeachStore();
    await signup(
      store,
      {
        op: 'signup',
        ...person,
        activity: 'free-time',
        slots: [{ date: '2026-12-14', start: '13:00' }],
      },
      mondayMorning,
      'director-secret'
    );
    const response = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=storage', {
        headers: { 'x-teach-admin': 'director-secret' },
      }),
      store,
      { adminSecret: 'director-secret' },
      mondayMorning
    );
    const report = (await response.json()) as {
      bytes: number;
      budgetBytes: number;
      percent: number;
      limits: { perObjectLabel: string };
    };
    expect(report.bytes).toBeGreaterThan(0);
    expect(report.budgetBytes).toBe(10 * 1024 * 1024);
    expect(report.percent).toBeLessThan(1);
    expect(report.limits.perObjectLabel).toContain('5 GB');
  });

  it('signs up from a name and lists that name on the leaderboard', async () => {
    const store = new MemoryTeachStore();
    const created = await signup(
      store,
      {
        op: 'signup',
        name: 'Alex Patel',
        email: '',
        family: '',
        activity: 'preschool',
        lessonSource: 'hub',
        lessonTitle: '',
        slots: [coverageSlot],
      },
      mondayMorning
    );
    expect(created.status).toBe(200);
    const board = await handleTeachRequest(
      new Request('https://hub.test/api/teach?op=leaderboard'),
      store,
      {},
      mondayMorning
    );
    expect(await board.json()).toEqual({
      leaderboard: [{ family: 'Alex Patel', hours: 0.5 }],
    });
  });

  it('cancels an open half hour only with its token', async () => {
    const store = new MemoryTeachStore();
    const created = await signup(
      store,
      { op: 'signup', ...person, activity: 'lower-elementary', slots: [coverageSlot] },
      mondayMorning
    );
    const body = (await created.json()) as {
      claims: Array<{ id: string; cancelToken: string; weekStart: string }>;
    };
    const wrong = await signup(store, {
      op: 'cancel',
      claimId: body.claims[0].id,
      token: 'not-the-token',
      weekStart: body.claims[0].weekStart,
    }, mondayMorning);
    expect(wrong.status).toBe(403);

    const cancelled = await handleTeachRequest(
      new Request('https://hub.test/api/teach', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          op: 'cancel',
          claimId: body.claims[0].id,
          token: body.claims[0].cancelToken,
          weekStart: body.claims[0].weekStart,
        }),
      }),
      store,
      {},
      mondayMorning
    );
    expect(cancelled.status).toBe(200);
  });
});
