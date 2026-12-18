import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { teachPageContent } from '../../i18n/pages/teach';
import { fetchLeaderboard } from '../../teach/api';
import { LeaderboardEntry } from '../../teach/types';
import { TeachTeaser } from './TeachTeaser';

jest.mock('../../teach/config', () => ({
  ...jest.requireActual('../../teach/config'),
  SHOW_CONTRIBUTOR_NAMES: true,
}));

jest.mock('../../teach/api', () => ({
  fetchLeaderboard: jest.fn(),
}));

const fetchLeaderboardMock = fetchLeaderboard as jest.MockedFunction<typeof fetchLeaderboard>;

const deferred = <T,>() => {
  let resolve: (value: T) => void = () => undefined;
  let reject: (reason: unknown) => void = () => undefined;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const renderTeaser = () =>
  render(
    <MemoryRouter>
      <TeachTeaser />
    </MemoryRouter>
  );

describe('teach teaser', () => {
  beforeEach(() => {
    fetchLeaderboardMock.mockReset();
  });

  it('shows the first three families and links to teaching', async () => {
    fetchLeaderboardMock.mockResolvedValue({
      leaderboard: [
        { family: 'Lovelace', hours: 2 },
        { family: 'Nguyen', hours: 1 },
        { family: 'Patel', hours: 1.5 },
        { family: 'Garcia', hours: 4 },
      ],
    });
    renderTeaser();

    expect(screen.getByText(teachPageContent.parentBlurb)).toBeInTheDocument();
    expect(await screen.findByText('Lovelace · 2 hours')).toBeInTheDocument();
    expect(screen.getByText('Nguyen · 1 hour')).toBeInTheDocument();
    expect(screen.getByText('Patel · 1.5 hours')).toBeInTheDocument();
    expect(screen.queryByText(/Garcia/)).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('link', { name: teachPageContent.parentCta })).toHaveAttribute('href', '/teach');
  });

  it('keeps the invitation when the family list is empty', async () => {
    fetchLeaderboardMock.mockResolvedValue({ leaderboard: [] });
    renderTeaser();

    expect(screen.getByRole('link', { name: teachPageContent.parentCta })).toBeInTheDocument();
    await waitFor(() => expect(fetchLeaderboardMock).toHaveBeenCalled());
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('keeps the invitation when the family list cannot be loaded', async () => {
    fetchLeaderboardMock.mockRejectedValue(new Error('down'));
    renderTeaser();

    expect(screen.getByText(teachPageContent.parentBlurb)).toBeInTheDocument();
    await waitFor(() => expect(fetchLeaderboardMock).toHaveBeenCalled());
    await act(async () => {
      await fetchLeaderboardMock.mock.results[0]?.value.catch(() => undefined);
    });
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('ignores a family list that arrives after the teaser is gone', async () => {
    const late = deferred<{ leaderboard: LeaderboardEntry[] }>();
    fetchLeaderboardMock.mockReturnValueOnce(late.promise);
    const view = renderTeaser();
    view.unmount();
    await act(async () => {
      late.resolve({ leaderboard: [{ family: 'Lovelace', hours: 1 }] });
    });

    const failed = deferred<{ leaderboard: LeaderboardEntry[] }>();
    fetchLeaderboardMock.mockReturnValueOnce(failed.promise);
    renderTeaser().unmount();
    await act(async () => {
      failed.reject(new Error('late'));
      await failed.promise.catch(() => undefined);
    });

    expect(fetchLeaderboardMock).toHaveBeenCalledTimes(2);
  });
});
