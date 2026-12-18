import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { teachPageContent } from '../../i18n/pages/teach';
import { fetchBoard } from '../../teach/api';
import { TeachPage } from './TeachPage';

jest.mock('../../teach/api', () => ({
  fetchBoard: jest.fn(),
  fetchLeaderboard: jest.fn(),
  submitScreening: jest.fn(),
  submitSignup: jest.fn(),
  cancelSignup: jest.fn(),
}));

const fetchBoardMock = fetchBoard as jest.MockedFunction<typeof fetchBoard>;

describe('Teach with us', () => {
  beforeEach(() => {
    class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    window.ResizeObserver = Observer as unknown as typeof ResizeObserver;
    fetchBoardMock.mockRejectedValue(new Error('The signup service did not respond.'));
  });

  it('shows the screening pitch and the hour request', async () => {
    render(
      <MemoryRouter>
        <TeachPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: teachPageContent.heroTitle })).toBeInTheDocument();
    expect(screen.getByText(teachPageContent.heroLead)).toBeInTheDocument();
    expect(screen.getByText(teachPageContent.heroContribution)).toBeInTheDocument();
    expect(screen.getByText(teachPageContent.heroReply)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: teachPageContent.screeningTitle })).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('The signup service did not respond.');
  });
});
