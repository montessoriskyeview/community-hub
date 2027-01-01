import { fireEvent, render, screen } from '@testing-library/react';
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

  it('shows the screening form first and keeps the details in collapsible sections', async () => {
    render(
      <MemoryRouter>
        <TeachPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: teachPageContent.heroTitle })).toBeInTheDocument();
    expect(screen.getByText(teachPageContent.heroDescription)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: teachPageContent.screeningTitle })).toBeInTheDocument();
    expect(screen.getByLabelText(/Your name/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: teachPageContent.hoursTitle })).toHaveAttribute(
      'href',
      '#hours'
    );
    expect(screen.getByRole('heading', { level: 2, name: teachPageContent.detailsHeading })).toBeInTheDocument();

    const headings = screen.getAllByRole('heading').map(heading => heading.textContent);
    expect(headings.indexOf(teachPageContent.screeningTitle)).toBeLessThan(
      headings.indexOf(teachPageContent.detailsHeading)
    );

    expect(screen.getByText(teachPageContent.whoParagraph)).not.toBeVisible();
    fireEvent.click(screen.getByText(teachPageContent.whoHeading));
    expect(screen.getByText(teachPageContent.whoParagraph)).toBeVisible();

    fireEvent.click(screen.getByRole('heading', { level: 3, name: teachPageContent.hoursTitle }));
    expect(await screen.findByRole('alert')).toHaveTextContent('The signup service did not respond.');
  });
});
