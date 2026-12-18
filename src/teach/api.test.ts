import {
  cancelSignup,
  fetchBoard,
  fetchLeaderboard,
  fetchReview,
  fetchStorage,
  submitReview,
  submitScreening,
  submitSignup,
} from './api';

const jsonResponse = (status: number, body: unknown) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
  text: async () => JSON.stringify(body),
});

const screening = {
  name: 'Ada Lovelace',
  phone: '7025550100',
  email: 'ada@example.com',
  experience: 'Homeschool parent',
  ages: 'Preschool-aged',
  availability: 'Tuesday mornings',
};

describe('teach API client', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('loads a board with and without an email', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { weekStart: '2026-12-14' }));

    await fetchBoard('2026-12-14', 'Ada@Example.com');
    await fetchBoard('2026-12-14', '');

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/teach?op=board&week=2026-12-14&email=Ada%40Example.com',
      expect.objectContaining({
        headers: { accept: 'application/json' },
      })
    );
    expect(String(fetchMock.mock.calls[1][0])).not.toContain('email=');
  });

  it('posts signup, screening, cancel, and review, and reads the leaderboard and storage', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));

    await fetchLeaderboard();
    await submitSignup({
      name: 'Ada',
      email: 'ada@example.com',
      family: 'Lovelace',
      activity: 'preschool',
      lessonSource: 'hub',
      lessonTitle: '',
      slots: [{ date: '2026-12-16', start: '09:00' }],
    });
    await submitScreening(screening);
    await cancelSignup({
      claimId: 'claim-1',
      token: 'token-1',
      weekStart: '2026-12-14',
    });
    await fetchReview('2026-12-14', 'director-secret');
    await submitReview('director-secret', {
      claimId: 'claim-1',
      weekStart: '2026-12-14',
      decision: 'approve',
      reason: '',
    });
    await fetchStorage('director-secret');

    const urls = fetchMock.mock.calls.map(call => String(call[0]));
    expect(urls).toContain('/api/teach/?op=leaderboard');
    expect(urls).toContain('/api/teach?op=review&week=2026-12-14');
    expect(urls).toContain('/api/teach?op=storage');
    const posted = fetchMock.mock.calls.filter(call => call[1]?.method === 'POST');
    expect(posted).toHaveLength(4);
    posted.forEach(call => {
      expect(call[1].headers.accept).toBe('application/json');
      expect(call[1].headers['content-type']).toBe('application/json');
    });
    const reviewCall = posted.find(call => String(call[1].body).includes('"op":"review"'));
    expect(reviewCall?.[1].headers['x-teach-admin']).toBe('director-secret');
  });

  it('uses a JSON error, an empty error, and a non-JSON body', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Choose a school week.' }),
    });
    await expect(fetchBoard('nope', '')).rejects.toThrow('Choose a school week.');

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: '' }),
    });
    await expect(fetchLeaderboard()).rejects.toThrow('The signup service did not respond.');

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 502,
      json: async () => {
        throw new Error('not json');
      },
    });
    await expect(fetchStorage('secret')).rejects.toThrow('The signup service did not respond.');
  });
});
