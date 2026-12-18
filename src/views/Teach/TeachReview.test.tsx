import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ACTIVITY_BY_ID, SEASON_END, SEASON_START } from '../../teach/config';
import { fetchReview, submitReview } from '../../teach/api';
import { saveAdminSecret } from '../../teach/browser';
import { formatDayLabel, formatSlotRange, mondayOfWeek, reviewWeekShift } from '../../teach/time';
import { ReviewClaim } from '../../teach/types';
import { TeachReview } from './TeachReview';

jest.mock('../../teach/api', () => ({
  fetchReview: jest.fn(),
  submitReview: jest.fn(),
}));

jest.mock('../../teach/time', () => {
  const actual = jest.requireActual('../../teach/time');
  return {
    ...actual,
    defaultWeekStart: () => (global as { __reviewWeek?: string | null }).__reviewWeek ?? null,
  };
});

const fetchReviewMock = fetchReview as jest.MockedFunction<typeof fetchReview>;
const submitReviewMock = submitReview as jest.MockedFunction<typeof submitReview>;

const SECRET = 'director-secret';
const secondWeek = reviewWeekShift(mondayOfWeek(SEASON_START), 1);
if (!secondWeek) {
  throw new Error('The teaching season needs a second week for these tests.');
}
const WEEK = secondWeek;

const setReviewWeek = (week: string | null) => {
  (global as { __reviewWeek?: string | null }).__reviewWeek = week;
};

type ReviewPayload = {
  weekStart: string;
  claims: ReviewClaim[];
  earlierPending: ReviewClaim[];
};

const deferred = <T,>() => {
  let resolve: (value: T) => void = () => undefined;
  let reject: (reason: unknown) => void = () => undefined;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const claim = (overrides: Partial<ReviewClaim> = {}): ReviewClaim => ({
  id: 'claim-1',
  weekStart: WEEK,
  activity: 'preschool',
  date: '2027-01-05',
  start: '09:00',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  family: 'Lovelace',
  lessonSource: null,
  lessonTitle: '',
  status: 'pending',
  denyReason: '',
  createdAt: '2027-01-04T15:00:00.000Z',
  past: false,
  ...overrides,
});

const reviewOf = (claims: ReviewClaim[], earlierPending: ReviewClaim[] = []): ReviewPayload => ({
  weekStart: WEEK,
  claims,
  earlierPending,
});

const whenLabel = (item: ReviewClaim) =>
  `${ACTIVITY_BY_ID[item.activity].label} · ${formatDayLabel(item.date)} · ${formatSlotRange(item.start)}${
    item.past ? ' · past' : ''
  }`;

const statusLabel = (item: ReviewClaim) =>
  [
    item.status,
    item.lessonTitle ? `Lesson: ${item.lessonTitle}` : '',
    item.lessonSource === 'hub' ? 'Hub curriculum' : '',
    item.denyReason,
  ]
    .filter(Boolean)
    .join(' · ');

const whoLabel = (item: ReviewClaim) => `${item.name} · ${item.family} · ${item.email}`;

const rowFor = (name: string) => {
  const item = screen.getAllByRole('listitem').find(row => within(row).queryByText(new RegExp(name)));
  if (!item) {
    throw new Error(`Missing row for ${name}`);
  }
  return item;
};

const sessionStore = new Map<string, string>();

const installSession = () => {
  sessionStore.clear();
  const storage = window.sessionStorage;
  (storage.getItem as jest.Mock).mockImplementation((key: string) =>
    sessionStore.has(key) ? sessionStore.get(key) ?? null : null
  );
  (storage.setItem as jest.Mock).mockImplementation((key: string, value: string) => {
    sessionStore.set(key, String(value));
  });
  (storage.removeItem as jest.Mock).mockImplementation((key: string) => {
    sessionStore.delete(key);
  });
  (storage.clear as jest.Mock).mockImplementation(() => {
    sessionStore.clear();
  });
};

const renderUnlocked = () => {
  saveAdminSecret(SECRET);
  return render(<TeachReview />);
};

describe('review teaching requests', () => {
  beforeEach(() => {
    setReviewWeek(WEEK);
    installSession();
    saveAdminSecret('');
    fetchReviewMock.mockReset();
    submitReviewMock.mockReset();
  });

  it('asks for the director password before it loads signups', async () => {
    fetchReviewMock.mockResolvedValue(reviewOf([]));
    render(<TeachReview />);

    expect(screen.getByRole('heading', { name: 'Review teaching requests' })).toBeInTheDocument();
    expect(screen.getByText(/Enter the director password/)).toBeInTheDocument();
    expect(fetchReviewMock).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Director password/), { target: { value: `  ${SECRET}  ` } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('Nothing is waiting in this view.')).toBeInTheDocument();
    expect(fetchReviewMock).toHaveBeenCalledWith(WEEK, SECRET);
    expect(screen.getByText(`Week of ${formatDayLabel(WEEK)}`)).toBeInTheDocument();
    expect(screen.getByText(/Removing a confirmed signup frees that half hour/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Director password/)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Still waiting from earlier weeks' })).not.toBeInTheDocument();
  });

  it.skip('lists pending signups, then approves, denies, and removes one', async () => {
    const pending = claim({
      id: 'pending-1',
      past: true,
      lessonSource: 'hub',
      lessonTitle: 'Pink tower',
      date: '2026-12-15',
    });
    const confirmed = claim({
      id: 'confirmed-1',
      activity: 'kindergarten',
      status: 'confirmed',
      name: 'Grace Hopper',
      email: 'grace@example.com',
      family: 'Hopper',
      lessonSource: 'bring',
      start: '13:00',
      date: '2027-01-06',
    });
    const denied = claim({
      id: 'denied-1',
      activity: 'free-time',
      status: 'denied',
      name: 'Katherine Johnson',
      email: 'katherine@example.com',
      family: 'Johnson',
      denyReason: 'Schedule changed',
      start: '15:00',
      date: '2027-01-07',
    });
    const earlier = claim({
      id: 'earlier-1',
      activity: 'lower-elementary',
      weekStart: '2026-12-28',
      name: 'Mary Jackson',
      email: 'mary@example.com',
      family: 'Jackson',
      date: '2026-12-30',
      past: true,
    });
    fetchReviewMock.mockResolvedValue(reviewOf([pending, confirmed, denied], [earlier]));
    const approval = deferred<{ claim: undefined }>();
    submitReviewMock.mockResolvedValue({ claim: undefined });
    submitReviewMock.mockReturnValueOnce(approval.promise);
    renderUnlocked();

    expect(await screen.findByText(whenLabel(pending))).toBeInTheDocument();
    expect(screen.getByText(statusLabel(pending))).toBeInTheDocument();
    expect(screen.getByText(whoLabel(pending))).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Still waiting from earlier weeks' })).toBeInTheDocument();
    expect(screen.getByText(whenLabel(earlier))).toBeInTheDocument();
    expect(screen.getByText(whoLabel(earlier))).toBeInTheDocument();
    expect(screen.queryByText(whoLabel(confirmed))).not.toBeInTheDocument();
    expect(screen.queryByText(whoLabel(denied))).not.toBeInTheDocument();
    expect(screen.queryByText('Nothing is waiting in this view.')).not.toBeInTheDocument();

    fireEvent.click(within(rowFor('Ada Lovelace')).getByRole('button', { name: 'Approve' }));
    expect(within(rowFor('Ada Lovelace')).getByRole('button', { name: 'Approve' })).toBeDisabled();
    await act(async () => {
      approval.resolve({ claim: undefined });
    });
    await waitFor(() => expect(fetchReviewMock).toHaveBeenCalledTimes(2));
    expect(submitReviewMock).toHaveBeenCalledWith(SECRET, {
      claimId: pending.id,
      weekStart: pending.weekStart,
      decision: 'approve',
      reason: '',
    });
    await waitFor(() => {
      expect(within(rowFor('Ada Lovelace')).getByRole('button', { name: 'Approve' })).toBeEnabled();
    });

    fireEvent.change(within(rowFor('Ada Lovelace')).getByLabelText('Reason if you deny or remove'), {
      target: { value: 'Schedule is full' },
    });
    fireEvent.click(within(rowFor('Ada Lovelace')).getByRole('button', { name: 'Deny' }));
    await waitFor(() =>
      expect(submitReviewMock).toHaveBeenCalledWith(SECRET, {
        claimId: pending.id,
        weekStart: pending.weekStart,
        decision: 'deny',
        reason: 'Schedule is full',
      })
    );

    fireEvent.click(screen.getByRole('button', { name: 'Show every signup this week' }));
    expect(screen.getByText(whoLabel(confirmed))).toBeInTheDocument();
    expect(screen.getByText(statusLabel(confirmed))).toBeInTheDocument();
    expect(screen.getByText(whoLabel(denied))).toBeInTheDocument();
    expect(screen.getByText(statusLabel(denied))).toBeInTheDocument();
    expect(within(rowFor('Grace Hopper')).queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
    expect(within(rowFor('Katherine Johnson')).queryByLabelText('Reason if you deny or remove')).not.toBeInTheDocument();
    expect(within(rowFor('Katherine Johnson')).queryByRole('button', { name: 'Deny' })).not.toBeInTheDocument();
    expect(within(rowFor('Katherine Johnson')).getByRole('button', { name: 'Approve' })).toBeInTheDocument();

    fireEvent.change(within(rowFor('Grace Hopper')).getByLabelText('Reason if you deny or remove'), {
      target: { value: 'Family asked to drop this' },
    });
    fireEvent.click(within(rowFor('Grace Hopper')).getByRole('button', { name: 'Remove' }));
    await waitFor(() =>
      expect(submitReviewMock).toHaveBeenCalledWith(SECRET, {
        claimId: confirmed.id,
        weekStart: confirmed.weekStart,
        decision: 'deny',
        reason: 'Family asked to drop this',
      })
    );

    fireEvent.click(screen.getByRole('button', { name: 'Show pending only' }));
    expect(screen.queryByText(whoLabel(confirmed))).not.toBeInTheDocument();
    expect(screen.getByText(whoLabel(pending))).toBeInTheDocument();
    expect(screen.getByText(whoLabel(earlier))).toBeInTheDocument();
  });

  it('shows a decision failure and locks the desk when the password is rejected', async () => {
    fetchReviewMock.mockResolvedValue(reviewOf([claim()]));
    submitReviewMock
      .mockRejectedValueOnce(new Error('That half hour is already taken.'))
      .mockRejectedValueOnce('down')
      .mockRejectedValueOnce(new Error('Wrong password'));
    renderUnlocked();
    expect(await screen.findByText(whoLabel(claim()))).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('That half hour is already taken.');

    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('That signup could not be updated.');

    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(await screen.findByLabelText(/Director password/)).toBeInTheDocument();
    expect(submitReviewMock).toHaveBeenCalledTimes(3);
  });

  it('locks the desk when the stored password is rejected', async () => {
    fetchReviewMock.mockRejectedValue(new Error('Wrong password'));
    renderUnlocked();

    expect(await screen.findByLabelText(/Director password/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'This week' })).not.toBeInTheDocument();
  });

  it('shows the load error and keeps the desk open', async () => {
    fetchReviewMock.mockRejectedValue(new Error('The review list did not load.'));
    renderUnlocked();

    expect(await screen.findByRole('alert')).toHaveTextContent('The review list did not load.');
    expect(screen.getByRole('heading', { name: 'This week' })).toBeInTheDocument();
    expect(screen.queryByLabelText(/Director password/)).not.toBeInTheDocument();
  });

  it('ignores a review list that arrives after the page is gone', async () => {
    const late = deferred<ReviewPayload>();
    fetchReviewMock.mockReturnValueOnce(late.promise);
    const view = renderUnlocked();
    view.unmount();
    await act(async () => {
      late.resolve(reviewOf([]));
    });

    const failed = deferred<ReviewPayload>();
    fetchReviewMock.mockReturnValueOnce(failed.promise);
    renderUnlocked().unmount();
    await act(async () => {
      failed.reject(new Error('late'));
      await failed.promise.catch(() => undefined);
    });

    expect(fetchReviewMock).toHaveBeenCalledTimes(2);
  });

  it('moves between school weeks and stops at the season edges', async () => {
    const firstWeek = mondayOfWeek(SEASON_START);
    const lastWeek = mondayOfWeek(SEASON_END);
    const afterFirst = reviewWeekShift(firstWeek, 1);
    const beforeLast = reviewWeekShift(lastWeek, -1);
    if (!afterFirst || !beforeLast) {
      throw new Error('The teaching season needs weeks on either side of the edges.');
    }
    fetchReviewMock.mockResolvedValue(reviewOf([]));

    setReviewWeek(firstWeek);
    const view = renderUnlocked();
    expect(reviewWeekShift(firstWeek, -1)).toBeNull();
    expect(screen.getByRole('button', { name: 'Previous week' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Previous week' }));
    expect(fetchReviewMock).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Next week' }));
    await waitFor(() => expect(fetchReviewMock).toHaveBeenCalledWith(afterFirst, SECRET));
    expect(screen.getByText(`Week of ${formatDayLabel(afterFirst)}`)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Previous week' }));
    await waitFor(() => expect(fetchReviewMock).toHaveBeenCalledWith(firstWeek, SECRET));
    view.unmount();

    setReviewWeek(lastWeek);
    renderUnlocked();
    expect(reviewWeekShift(lastWeek, 1)).toBeNull();
    expect(await screen.findByRole('button', { name: 'Next week' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Next week' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous week' }));
    await waitFor(() => expect(fetchReviewMock).toHaveBeenCalledWith(beforeLast, SECRET));
    expect(screen.getByText(`Week of ${formatDayLabel(beforeLast)}`)).toBeInTheDocument();
  });

  it('shows an empty desk when the season has no open week', () => {
    setReviewWeek(null);
    renderUnlocked();

    expect(fetchReviewMock).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Previous week' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next week' })).toBeDisabled();
    expect(screen.getByText('Week of')).toBeInTheDocument();
    expect(screen.getByText('Nothing is waiting in this view.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next week' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous week' }));
    expect(fetchReviewMock).not.toHaveBeenCalled();
  });
});
