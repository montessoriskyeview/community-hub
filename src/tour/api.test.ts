import { submitTourRequest, TourSubmitError } from './api';
import { TOUR_ENDPOINT } from './copy';
import { formatSubmittedAt } from './email';
import { parseTourSubmission, tourFieldMessages } from './validate';
import { handleTourRequest } from './handler';

const submission = {
  parentName: 'Ada Lovelace',
  phone: '7025550100',
  email: 'ada@example.com',
  childCount: '2' as const,
  childAges: '6 and 8',
  programInterest: 'Part-time' as const,
  preferredTimes: 'Tuesday',
  heardAbout: 'A neighbor',
  message: 'We would like to visit.',
};

describe('tour request client', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('posts the tour fields and accepts a confirmed send', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });

    await expect(submitTourRequest(submission)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      TOUR_ENDPOINT,
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('uses Hannah as the fallback when mail fails without a body', async () => {
    fetchMock.mockRejectedValueOnce(new Error('offline'));
    await expect(submitTourRequest(submission)).rejects.toMatchObject({
      smtpFailed: true,
      message: 'Mail could not be sent.',
    });

    fetchMock.mockResolvedValueOnce({
      ok: false,
      json: async () => {
        throw new Error('not json');
      },
    });
    const error = await submitTourRequest(submission).catch(reason => reason);
    expect(error).toBeInstanceOf(TourSubmitError);
    expect(error.smtpFailed).toBe(true);
    expect(error.phone).toMatch(/760/);
  });

  it('returns field errors when the form needs a correction', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({
        ok: false,
        fields: { parentName: tourFieldMessages.parentName },
      }),
    });

    const error = await submitTourRequest(submission).catch(reason => reason);
    expect(error).toBeInstanceOf(TourSubmitError);
    expect(error.smtpFailed).toBe(false);
    expect(error.fields.parentName).toBe(tourFieldMessages.parentName);
  });
});

function rejectedTour(input: unknown) {
  const result = parseTourSubmission(input);
  if (result.ok) {
    throw new Error('Expected the tour request to be rejected');
  }
  return result;
}

describe('tour validation edges', () => {
  const valid = { ...submission };

  it('asks to shorten answers that are past the limit and rejects a bad program', () => {
    const parsed = rejectedTour({
      ...valid,
      parentName: 'A'.repeat(121),
      phone: '1'.repeat(16),
      email: 'not-an-email',
      childCount: '0',
      childAges: 'A'.repeat(201),
      programInterest: 'Boarding',
      preferredTimes: 'A'.repeat(201),
      heardAbout: 'A'.repeat(201),
      message: 'A'.repeat(2001),
    });
    expect(parsed.ok).toBe(false);
    expect(parsed.fields.parentName).toBe(tourFieldMessages.tooLong);
    expect(parsed.fields.phone).toBe(tourFieldMessages.phone);
    expect(parsed.fields.email).toBe(tourFieldMessages.emailInvalid);
    expect(parsed.fields.childCount).toBe(tourFieldMessages.childCount);
    expect(parsed.fields.childAges).toBe(tourFieldMessages.tooLong);
    expect(parsed.fields.programInterest).toBe(tourFieldMessages.programInterest);
    expect(parsed.fields.preferredTimes).toBe(tourFieldMessages.tooLong);
    expect(parsed.fields.heardAbout).toBe(tourFieldMessages.tooLong);
    expect(parsed.fields.message).toBe(tourFieldMessages.tooLong);
  });

  it('rejects a request that is not a form and a missing email', () => {
    expect(parseTourSubmission(null).ok).toBe(false);
    const missing = rejectedTour({ ...valid, email: '   ' });
    expect(missing.ok).toBe(false);
    expect(missing.fields.email).toBe(tourFieldMessages.emailMissing);
  });
});

describe('tour mail handler edges', () => {
  it('rejects the wrong method, a huge body, and unreadable JSON', async () => {
    const method = await handleTourRequest(
      new Request('https://hub.test/api/tour', { method: 'GET' }),
      {},
      jest.fn()
    );
    expect(method.status).toBe(405);

    const huge = await handleTourRequest(
      new Request('https://hub.test/api/tour', {
        method: 'POST',
        headers: { 'content-length': '20001' },
        body: '{}',
      }),
      {},
      jest.fn()
    );
    expect(huge.status).toBe(400);

    const broken = await handleTourRequest(
      new Request('https://hub.test/api/tour', { method: 'POST', body: '{' }),
      {},
      jest.fn()
    );
    expect(broken.status).toBe(400);
  });

  it('falls back to the ISO time when the clock cannot be formatted', () => {
    const spy = jest.spyOn(Intl, 'DateTimeFormat').mockImplementation(() => {
      throw new Error('no locale');
    });
    const date = new Date('2026-12-16T05:14:00.000Z');
    expect(formatSubmittedAt(date)).toBe(date.toISOString());
    spy.mockRestore();
  });
});
