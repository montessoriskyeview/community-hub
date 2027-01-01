import { teachPageContent } from '../i18n/pages/teach';
import { TEACH_FORM_EVENT } from './analytics';
import { ACTIVITIES, SLOT_MINUTES } from './config';
import { handleTeachRequest } from './handler';
import {
  beautifySlots,
  directorCancelMessage,
  directorSignupMessage,
  hasSameDayGap,
} from './notice';
import { plainEmailCommands, readPlainEmailConfig } from './plain-email';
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
  secret?: string,
  notify?: (text: string) => Promise<void> | void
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
    { adminSecret: secret ? 'director-secret' : undefined, notify },
    now
  );

describe('teaching weeks', () => {
  it('opens on Tuesday when today is Sunday night', () => {
    expect(zonedClock(sundayEvening).isoDate).toBe('2026-12-13');
    expect(defaultWeekStart(sundayEvening)).toBe('2026-12-14');
    expect(visibleDays('2026-12-14', sundayEvening)).toEqual([
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
    ]);
  });

  it('hides today and tomorrow', () => {
    expect(visibleDays('2026-12-14', wednesdayMidMorning)).toEqual(['2026-12-18']);
  });

  it('moves to the next week after Friday afternoon', () => {
    expect(defaultWeekStart(fridayAfterClose)).toBe('2026-12-21');
    expect(visibleDays('2026-12-14', fridayAfterClose)).toEqual([]);
  });
});

describe('teaching signups', () => {
  const coverageSlot = { date: '2026-12-16', start: '09:00' };
  const person = {
    name: 'Alex Patel',
    email: 'alex@example.com',
    family: 'Patel',
    lessonSource: 'hub',
    lessonTitle: '',
  };

  it('keeps a class request pending and keeps emails off the public board', async () => {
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
    expect(body.claims[0].status).toBe('pending');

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
      coverage: Array<{
        id: string;
        cells: Array<{
          date: string;
          start: string;
          filled: number;
          spots: number;
          mine: string | null;
        }>;
      }>;
      leaderboard: Array<{ family: string; hours: number }>;
    };
    const preschool = board.coverage.find(item => item.id === 'preschool');
    const cell = preschool?.cells.find(
      item => item.date === '2026-12-16' && item.start === '09:00'
    );
    expect(cell).toMatchObject({ filled: 0, spots: 2, mine: 'pending' });
    expect(board.leaderboard).toEqual([]);
    const stored = await store.get('week/2026-12-14');
    const doc = JSON.parse(stored?.value ?? '{}') as {
      claims: Array<{ email: string }>;
    };
    expect(doc.claims[0].email).toBe('alex@example.com');
    expect(doc.claims[0].email.startsWith('name:')).toBe(false);
  });

  it('stops at two signups for the same half hour', async () => {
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
        slots: [coverageSlot, { date: '2026-12-17', start: '10:00' }],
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
        slots: [{ date: '2026-12-16', start: '13:00' }],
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

  it('requires an email and stores that address instead of a name key', async () => {
    const store = new MemoryTeachStore();
    const missing = await signup(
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
    expect(missing.status).toBe(400);
    expect(await missing.json()).toEqual({ error: 'Your email is required.' });

    const invalid = await signup(
      store,
      {
        op: 'signup',
        name: 'Alex Patel',
        email: 'not-an-email',
        family: '',
        activity: 'preschool',
        lessonSource: 'hub',
        lessonTitle: '',
        slots: [coverageSlot],
      },
      mondayMorning
    );
    expect(invalid.status).toBe(400);

    const notes: string[] = [];
    const created = await signup(
      store,
      {
        op: 'signup',
        name: 'Alex Patel',
        email: 'Alex@Example.com',
        family: '',
        activity: 'preschool',
        lessonSource: 'hub',
        lessonTitle: '',
        slots: [coverageSlot],
      },
      mondayMorning,
      undefined,
      text => {
        notes.push(text);
      }
    );
    expect(created.status).toBe(200);
    const stored = await store.get('week/2026-12-14');
    const doc = JSON.parse(stored?.value ?? '{}') as {
      claims: Array<{ email: string; family: string; name: string }>;
    };
    expect(doc.claims).toHaveLength(1);
    expect(doc.claims[0].email).toBe('alex@example.com');
    expect(doc.claims[0].email.startsWith('name:')).toBe(false);
    expect(doc.claims[0].family).toBe('Alex Patel');
    expect(notes[0]).toContain('Alex Patel');
    expect(notes[0]).toContain('alex@example.com');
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

  it('refuses today and tomorrow', async () => {
    const store = new MemoryTeachStore();
    const today = await signup(
      store,
      {
        op: 'signup',
        ...person,
        activity: 'preschool',
        slots: [{ date: '2026-12-14', start: '09:00' }],
      },
      mondayMorning
    );
    expect(today.status).toBe(400);
    const tomorrow = await signup(
      store,
      {
        op: 'signup',
        ...person,
        activity: 'preschool',
        slots: [{ date: '2026-12-15', start: '09:00' }],
      },
      mondayMorning
    );
    expect(tomorrow.status).toBe(400);
    expect(await tomorrow.json()).toEqual({
      error: 'Signups open the day after tomorrow.',
    });
  });

  it('stops a signup at 8 half hours', async () => {
    const store = new MemoryTeachStore();
    const morning = [
      '09:00',
      '09:30',
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '12:00',
      '12:30',
    ];
    const tooMany = await signup(
      store,
      {
        op: 'signup',
        ...person,
        activity: 'preschool',
        slots: [
          ...morning.map(start => ({ date: '2026-12-16', start })),
          { date: '2026-12-17', start: '09:00' },
        ],
      },
      mondayMorning
    );
    expect(tooMany.status).toBe(400);
    expect(await tooMany.json()).toEqual({
      error: 'Choose at least one half hour, up to 8 at a time.',
    });
  });

  it('tells the director when someone signs up and when they cancel', async () => {
    const notes: string[] = [];
    const store = new MemoryTeachStore();
    const slots = [
      { date: '2026-12-16', start: '09:00' },
      { date: '2026-12-16', start: '09:30' },
      { date: '2026-12-17', start: '09:00' },
      { date: '2026-12-17', start: '09:30' },
    ];
    const created = await signup(
      store,
      { op: 'signup', ...person, activity: 'preschool', slots },
      mondayMorning,
      undefined,
      text => {
        notes.push(text);
      }
    );
    expect(created.status).toBe(200);
    expect(notes).toEqual([
      'Sign up requested - Alex Patel - alex@example.com - Wed Dec 16 9am-10am, Thu Dec 17 9am-10am',
    ]);

    const body = (await created.json()) as {
      claims: Array<{ id: string; cancelToken: string; weekStart: string }>;
    };
    const cancelled = await signup(
      store,
      {
        op: 'cancel',
        claimId: body.claims[0].id,
        token: body.claims[0].cancelToken,
        weekStart: body.claims[0].weekStart,
      },
      mondayMorning,
      undefined,
      text => {
        notes.push(text);
      }
    );
    expect(cancelled.status).toBe(200);
    expect(notes[1]).toBe(
      'Sign up cancelled - Alex Patel - alex@example.com - Wed Dec 16 9am-9:30am'
    );
  });

  it('keeps the signup when the director email fails', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const store = new MemoryTeachStore();
    const created = await signup(
      store,
      { op: 'signup', ...person, activity: 'preschool', slots: [coverageSlot] },
      mondayMorning,
      undefined,
      async () => {
        throw new Error('smtp down');
      }
    );
    expect(created.status).toBe(200);
    const stored = await store.get('week/2026-12-14');
    const doc = JSON.parse(stored?.value ?? '{}') as {
      claims: Array<{ email: string }>;
    };
    expect(doc.claims[0].email).toBe('alex@example.com');
    expect(doc.claims[0].email.startsWith('name:')).toBe(false);
    spy.mockRestore();
  });
});

describe('teaching time notes', () => {
  const morning = [
    '09:00',
    '09:30',
    '10:00',
    '10:30',
    '11:00',
    '11:30',
    '12:00',
    '12:30',
  ];

  it('prints a block from the first time to the last', () => {
    const slots = morning.map(start => ({ date: '2026-12-14', start }));
    expect(beautifySlots(slots)).toBe('Mon Dec 14 9am-1pm');
    expect(hasSameDayGap(slots)).toBe(false);
  });

  it('does not warn when 9-10 is chosen on separate days', () => {
    const slots = ['2026-12-14', '2026-12-15', '2026-12-16'].flatMap(date => [
      { date, start: '09:00' },
      { date, start: '09:30' },
    ]);
    expect(hasSameDayGap(slots)).toBe(false);
    expect(beautifySlots(slots)).toBe(
      'Mon Dec 14 9am-10am, Tue Dec 15 9am-10am, Wed Dec 16 9am-10am'
    );
  });

  it('warns when the same day skips a half hour', () => {
    const slots = [
      { date: '2026-12-14', start: '09:00' },
      { date: '2026-12-14', start: '10:00' },
    ];
    expect(hasSameDayGap(slots)).toBe(true);
    expect(beautifySlots(slots)).toBe('Mon Dec 14 9am-9:30am, Mon Dec 14 10am-10:30am');
  });

  it('asks the director to review a request instead of calling it confirmed', () => {
    const claims = [
      {
        name: 'Alex Patel',
        email: 'alex@example.com',
        date: '2026-12-14',
        start: '09:00',
        status: 'pending',
      },
    ];
    expect(directorSignupMessage(claims)).toBe(
      'Sign up requested - Alex Patel - alex@example.com - Mon Dec 14 9am-9:30am'
    );
    expect(
      directorCancelMessage({
        name: 'Alex Patel',
        email: 'alex@example.com',
        date: '2026-12-17',
        start: '13:00',
      })
    ).toBe('Sign up cancelled - Alex Patel - alex@example.com - Thu Dec 17 1pm-1:30pm');
  });
});

describe('teaching screening', () => {
  const interest = {
    op: 'screen',
    name: 'Alex Patel',
    phone: '(760) 555-0100',
    email: 'alex@example.com',
    experience: 'Homeschool teaching',
    ages: 'Preschool-aged, Middle school',
    availability: 'Tuesday mornings',
  };

  it('requires an email, stores it, and includes name and email in the director note', async () => {
    const store = new MemoryTeachStore();
    const missing = await signup(store, { ...interest, email: '' }, mondayMorning);
    expect(missing.status).toBe(400);
    expect(await missing.json()).toEqual({ error: 'Your email is required.' });

    const invalid = await signup(
      store,
      { ...interest, email: 'not-an-email' },
      mondayMorning
    );
    expect(invalid.status).toBe(400);

    const notes: string[] = [];
    const created = await signup(store, interest, mondayMorning, undefined, text => {
      notes.push(text);
    });
    expect(created.status).toBe(200);
    expect(notes[0]).toContain('Alex Patel');
    expect(notes[0]).toContain('alex@example.com');
    const listed = await store.list();
    const screenKey = listed.find(item => item.key.startsWith('screen/'));
    expect(screenKey).toBeTruthy();
    const stored = await store.get(screenKey!.key);
    const record = JSON.parse(stored?.value ?? '{}') as { email: string };
    expect(record.email).toBe('alex@example.com');
    expect(record.email.startsWith('name:')).toBe(false);
  });

  it('keeps the screening address when the director email fails', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const store = new MemoryTeachStore();
    const created = await signup(store, interest, mondayMorning, undefined, async () => {
      throw new Error('smtp down');
    });
    expect(created.status).toBe(200);
    const listed = await store.list();
    const screenKey = listed.find(item => item.key.startsWith('screen/'));
    const stored = await store.get(screenKey!.key);
    const record = JSON.parse(stored?.value ?? '{}') as { email: string };
    expect(record.email).toBe('alex@example.com');
    spy.mockRestore();
  });
});

describe('teach recruiting copy', () => {
  it('uses the screening pitch and does not say spots are confirmed when you sign up', () => {
    expect(teachPageContent.heroTitle).toBe(
      'We’re currently welcoming families interested in sharing their talents and teaching alongside their children!'
    );
    expect(JSON.stringify(teachPageContent).toLowerCase()).not.toContain('mama');
    expect(teachPageContent.heroBlocks).toBe('Flexible half-hour (30-minute) blocks.');
    expect(teachPageContent.heroKids).toContain('part-time enrollment is fine');
    expect(teachPageContent.heroReply).toContain('within 48 hours');
    expect(teachPageContent.heroReply).toContain('within 24 hours');
    expect(teachPageContent.interestSentBody).toBe(
      'Your request has been sent. We will reach out to you within 48 hours.'
    );
    expect(teachPageContent.heroContribution).toContain('family contribution');
    expect(teachPageContent.vettingHeading).toBe('How we vet substitute teachers.');
    expect(teachPageContent.vettingParagraph).toBe(
      'Every first-time volunteer starts with a short screening chat with Hannah, our Director. Your first few classes are supervised, so you are never thrown in alone — and neither are our kids. Volunteers who have homeschooled their own children are vetted through screening and supervised classes; a background check is required for everyone else. We reply within 48 hours, and within 24 hours when a next-day teaching need comes up for already-screened volunteers.'
    );
    expect(teachPageContent.vettingParagraph).toContain('supervised');
    expect(teachPageContent.vettingHeading).not.toMatch(/no background check/i);
    expect(teachPageContent.vettingParagraph).not.toMatch(/no background check/i);
    const copy = JSON.stringify(teachPageContent);
    expect(copy.toLowerCase()).not.toContain('confirmed when you sign up');
    expect(copy).not.toContain('1/2-hour');
    expect(copy).not.toContain('1/2 hour');
    expect(copy.toLowerCase()).not.toContain('tuition');
    expect(copy.toLowerCase()).not.toContain('billing');
    expect(copy.toLowerCase()).not.toContain('pricing');
    expect(copy.toLowerCase()).not.toContain('refund');
  });

  it('adds middle school and describes preschool as preschool-aged', () => {
    expect(ACTIVITIES.find(item => item.id === 'preschool')?.description).toBe(
      'Preschool-aged.'
    );
    expect(ACTIVITIES.some(item => item.id === 'kindergarten')).toBe(true);
    expect(ACTIVITIES.find(item => item.id === 'middle-school')?.label).toBe(
      'Middle school'
    );
    expect(ACTIVITIES.find(item => item.id === 'middle-school')?.description).toBe(
      'Through 8th grade.'
    );
    expect(SLOT_MINUTES).toBe(30);
    const descriptions = ACTIVITIES.map(item => `${item.label} ${item.description}`).join(
      ' '
    );
    expect(descriptions).not.toContain('Ages 3');
    expect(descriptions.toLowerCase()).not.toContain('right away');
    expect(descriptions).not.toContain('1/2-hour');
  });

  it('names the analytics event for a teach form submit', () => {
    expect(TEACH_FORM_EVENT).toBe('teach_form_submit');
  });
});

describe('director email', () => {
  it('builds a text-only note and stays quiet without mail settings', () => {
    expect(readPlainEmailConfig({})).toBeNull();
    const config = readPlainEmailConfig({
      TEACH_SMTP_HOST: 'smtp.example.com',
      TEACH_SMTP_USER: 'desk@example.com',
      TEACH_SMTP_PASSWORD: 'secret-pass',
    });
    expect(config).toMatchObject({
      host: 'smtp.example.com',
      port: 465,
      to: 'nwlvmontessori@gmail.com',
    });
    const text = 'Sign up confirmed - Alex Patel - Mon Dec 14 9am-10am';
    const commands = plainEmailCommands(config!, text);
    expect(commands[7]).toContain('Content-Type: text/plain; charset=utf-8');
    expect(commands[7]).toContain(`Subject: ${text}`);
    expect(commands[7]).toContain(text);
    expect(commands.join('')).not.toContain('secret-pass');
    expect(commands.join('')).not.toContain('<html');
  });
});
