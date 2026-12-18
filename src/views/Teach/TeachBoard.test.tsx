import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { privacyFormNotice } from '../../config/privacyPolicy';
import { fetchBoard } from '../../teach/api';
import { ACTIVITIES } from '../../teach/config';
import { presentBoard } from '../../teach/model';
import { teachPageContent } from '../../i18n/pages/teach';
import {
  clearConsentDecisionForTests,
  getConsent,
  updateConsent,
} from '../../utils/performance';
import { TeachBoard } from './TeachBoard';

jest.mock('../../teach/api', () => ({
  fetchBoard: jest.fn(),
  submitSignup: jest.fn(),
  cancelSignup: jest.fn(),
}));

const fetchBoardMock = fetchBoard as jest.MockedFunction<typeof fetchBoard>;
const NOW = new Date('2026-12-15T20:00:00-08:00');

const renderBoard = () =>
  render(
    <MemoryRouter>
      <TeachBoard now={NOW} />
    </MemoryRouter>
  );

const morningSlots = () => screen.getAllByRole('button', { name: /AM.+Request/ });

describe('teaching enrollment picker', () => {
  beforeEach(() => {
    localStorage.clear();
    clearConsentDecisionForTests();
    updateConsent({ analytics: true, ads: false, marketing: false, decided: true });
    fetchBoardMock.mockImplementation(async (week: string) =>
      presentBoard(null, week, NOW, null, [])
    );
  });

  it('lists every class and starts on Preschool', async () => {
    renderBoard();

    const picker = await screen.findByRole('tablist', { name: 'Class' });
    ACTIVITIES.forEach(activity => {
      expect(within(picker).getByRole('tab', { name: activity.label })).toBeInTheDocument();
    });
    expect(within(picker).getByRole('tab', { name: 'Preschool', selected: true })).toBeInTheDocument();
    expect(screen.getByText('Preschool-aged.')).toBeInTheDocument();
    await waitFor(() => {
      expect(morningSlots()[0]).toBeEnabled();
    });
  });

  it('switches class, keeps that description, and clears a picked half hour', async () => {
    renderBoard();
    await waitFor(() => {
      expect(morningSlots()[0]).toBeEnabled();
    });

    fireEvent.click(morningSlots()[0]);
    expect(screen.getByRole('button', { name: 'Request' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Kindergarten' }));

    expect(screen.getByRole('tab', { name: 'Kindergarten', selected: true })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Preschool', selected: false })).toBeInTheDocument();
    expect(screen.getByText(/The director approves these based on what the week needs/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Request' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Selected/ })).not.toBeInTheDocument();
  });

  it('shows afternoon hours for structured free time', async () => {
    renderBoard();
    await waitFor(() => {
      expect(morningSlots().length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Structured free time' }));

    expect(
      screen.getByText(ACTIVITIES.find(activity => activity.id === 'free-time')?.description ?? '')
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /9:00 AM/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /1:00 PM.+Request/ }).length).toBeGreaterThan(0);
  });

  it('stops at 8 half hours and links to the privacy page before sending', async () => {
    renderBoard();
    await waitFor(() => {
      expect(morningSlots().length).toBeGreaterThan(8);
    });

    const slots = morningSlots();
    slots.slice(0, 8).forEach(slot => {
      fireEvent.click(slot);
    });
    fireEvent.click(slots[8]);

    expect(screen.getByText(teachPageContent.tooManySlots)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Selected/ })).toHaveLength(8);

    fireEvent.click(screen.getByRole('button', { name: 'Request' }));
    const dialog = await screen.findByRole('dialog', { name: teachPageContent.nameFormTitle });
    expect(within(dialog).getByText(privacyFormNotice)).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });

  it('asks to accept cookies or acknowledge before the request form opens', async () => {
    clearConsentDecisionForTests();
    renderBoard();
    await waitFor(() => {
      expect(morningSlots()[0]).toBeEnabled();
    });

    fireEvent.click(morningSlots()[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Request' }));

    const gate = screen.getByRole('dialog', { name: teachPageContent.cookieGateTitle });
    expect(within(gate).getByText(teachPageContent.cookieGateBody)).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: teachPageContent.nameFormTitle })).not.toBeInTheDocument();

    fireEvent.click(within(gate).getByRole('button', { name: teachPageContent.cookieAcknowledge }));

    expect(await screen.findByRole('dialog', { name: teachPageContent.nameFormTitle })).toBeInTheDocument();
    expect(getConsent()).toMatchObject({
      analytics: false,
      ads: false,
      marketing: false,
      decided: true,
    });
  });

  it('opens the request form after cookies are accepted', async () => {
    clearConsentDecisionForTests();
    renderBoard();
    await waitFor(() => {
      expect(morningSlots()[0]).toBeEnabled();
    });

    fireEvent.click(morningSlots()[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Request' }));
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.cookieAccept }));

    expect(await screen.findByRole('dialog', { name: teachPageContent.nameFormTitle })).toBeInTheDocument();
    expect(getConsent()).toMatchObject({
      analytics: true,
      ads: true,
      marketing: true,
      decided: true,
    });
  });
});
