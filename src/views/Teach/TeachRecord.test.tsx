import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { teachPageContent } from '../../i18n/pages/teach';
import { fetchBoard, fetchLeaderboard } from '../../teach/api';
import { BoardView } from '../../teach/types';
import { TeachRecord } from './TeachRecord';

jest.mock('../../teach/config', () => ({
  ...jest.requireActual('../../teach/config'),
  SHOW_CONTRIBUTOR_NAMES: true,
}));

jest.mock('../../teach/browser', () => ({
  loadTeachName: () => (global as { __teachName?: string }).__teachName ?? '',
  loadTeachEmail: () => (global as { __teachEmail?: string }).__teachEmail ?? '',
}));

jest.mock('../../teach/api', () => ({
  fetchBoard: jest.fn(),
  fetchLeaderboard: jest.fn(),
}));

const fetchBoardMock = fetchBoard as jest.MockedFunction<typeof fetchBoard>;
const fetchLeaderboardMock = fetchLeaderboard as jest.MockedFunction<typeof fetchLeaderboard>;

const renderRecord = () =>
  render(
    <MemoryRouter>
      <TeachRecord />
    </MemoryRouter>
  );

const boardWithMine = (mine: BoardView['mine']): BoardView => ({
  weekStart: '2026-12-14',
  days: [],
  prevWeek: null,
  nextWeek: null,
  coverage: [],
  requests: [],
  leaderboard: [],
  mine,
});

describe('contribution hours', () => {
  beforeEach(() => {
    (global as { __teachName?: string }).__teachName = 'Ada Lovelace';
    (global as { __teachEmail?: string }).__teachEmail = 'ada@example.com';
    fetchBoardMock.mockReset();
    fetchLeaderboardMock.mockReset();
  });

  it('shows a family list and the signed-in hours', async () => {
    fetchLeaderboardMock.mockResolvedValue({
      leaderboard: [
        { family: 'Lovelace', hours: 2 },
        { family: 'Nguyen', hours: 1.5 },
      ],
    });
    fetchBoardMock.mockResolvedValue(
      boardWithMine({ confirmedHours: 2, pendingHours: 0.5, claims: [] })
    );

    renderRecord();

    expect(await screen.findByText('Lovelace · 2 hours')).toBeInTheDocument();
    expect(screen.getByText('Nguyen · 1.5 hours')).toBeInTheDocument();
    expect(screen.getByText(/Ada Lovelace/)).toHaveTextContent('2 hours');
    expect(screen.getByText(/Ada Lovelace/)).toHaveTextContent('0.5 hours');
    expect(screen.getByRole('link', { name: teachPageContent.recordBack })).toHaveAttribute(
      'href',
      '/teach'
    );
  });

  it('says the list is empty and clears hours when the requests fail', async () => {
    fetchLeaderboardMock.mockRejectedValue(new Error('down'));
    fetchBoardMock.mockRejectedValue(new Error('down'));

    renderRecord();

    expect(await screen.findByText(teachPageContent.leaderboardEmpty)).toBeInTheDocument();
    expect(screen.queryByText(/Ada Lovelace/)).not.toBeInTheDocument();
  });

  it('does not look up a board when this device has no email', async () => {
    (global as { __teachName?: string }).__teachName = '';
    (global as { __teachEmail?: string }).__teachEmail = '';
    fetchLeaderboardMock.mockResolvedValue({ leaderboard: [] });

    renderRecord();

    expect(await screen.findByText(teachPageContent.leaderboardEmpty)).toBeInTheDocument();
    expect(fetchBoardMock).not.toHaveBeenCalled();
  });

  it('ignores a response that arrives after the page is gone', async () => {
    let resolveHours: (value: { leaderboard: [] }) => void = () => undefined;
    fetchLeaderboardMock.mockReturnValue(
      new Promise(resolve => {
        resolveHours = resolve;
      })
    );
    fetchBoardMock.mockReturnValue(new Promise(() => undefined));

    const view = renderRecord();
    view.unmount();
    resolveHours({ leaderboard: [] });

    await waitFor(() => {
      expect(fetchLeaderboardMock).toHaveBeenCalled();
    });
  });
});
