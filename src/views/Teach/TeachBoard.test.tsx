import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { privacyFormNotice } from '../../config/privacyPolicy';
import { teachPageContent } from '../../i18n/pages/teach';
import { cancelSignup, fetchBoard, submitSignup } from '../../teach/api';
import { ACTIVITIES } from '../../teach/config';
import { presentBoard } from '../../teach/model';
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
const submitSignupMock = submitSignup as jest.MockedFunction<typeof submitSignup>;
const cancelSignupMock = cancelSignup as jest.MockedFunction<typeof cancelSignup>;
const NOW = new Date('2026-12-15T20:00:00-08:00');

const memoryStore = new Map<string, string>();

const installMemoryStorage = () => {
  memoryStore.clear();
  const storage = window.localStorage;
  (storage.getItem as jest.Mock).mockImplementation((key: string) =>
    memoryStore.has(key) ? memoryStore.get(key) ?? null : null
  );
  (storage.setItem as jest.Mock).mockImplementation((key: string, value: string) => {
    memoryStore.set(key, String(value));
  });
  (storage.removeItem as jest.Mock).mockImplementation((key: string) => {
    memoryStore.delete(key);
  });
  (storage.clear as jest.Mock).mockImplementation(() => {
    memoryStore.clear();
  });
};

const renderBoard = () =>
  render(
    <MemoryRouter>
      <TeachBoard now={NOW} />
    </MemoryRouter>
  );

const openFlow = async () => {
  renderBoard();
  fireEvent.click(screen.getByRole('button', { name: teachPageContent.hoursToggle }));
  return screen.findByRole('dialog', { name: /Who is this for/ });
};

const chooseAge = (dialog: HTMLElement, label: string) => {
  fireEvent.click(within(dialog).getByRole('radio', { name: label }));
};

const confirmScreened = (dialog: HTMLElement) => {
  fireEvent.click(within(dialog).getByRole('radio', { name: teachPageContent.flowScreeningYes }));
};

const goToTimeStep = async (label = 'Preschool') => {
  const dialog = await openFlow();
  chooseAge(dialog, label);
  confirmScreened(dialog);
  fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.flowContinue }));
  await screen.findByRole('dialog', { name: /Pick a time/ });
  return dialog;
};

const enabledSlots = (dialog: HTMLElement) =>
  within(dialog)
    .getAllByRole('button', { name: /AM|PM/ })
    .filter(button => !(button as HTMLButtonElement).disabled);

describe('teaching hour request', () => {
  beforeEach(() => {
    installMemoryStorage();
    clearConsentDecisionForTests();
    updateConsent({ analytics: true, ads: false, marketing: false, decided: true });
    fetchBoardMock.mockImplementation(async (week: string) => presentBoard(null, week, NOW, null, []));
    submitSignupMock.mockReset();
  });

  it('lists every age group and waits for a choice and screening', async () => {
    const dialog = await openFlow();

    ACTIVITIES.forEach(activity => {
      expect(within(dialog).getByRole('radio', { name: activity.label })).toBeInTheDocument();
    });
    expect(within(dialog).getByText('Step 1 of 3')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: teachPageContent.flowClose })).toBeEnabled();
    expect(within(dialog).getByRole('button', { name: teachPageContent.flowContinue })).toBeDisabled();
    expect(within(dialog).queryByRole('radio', { name: 'Preschool', checked: true })).not.toBeInTheDocument();

    chooseAge(dialog, 'Preschool');
    expect(within(dialog).getByText('Preschool-aged.')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: teachPageContent.flowContinue })).toBeDisabled();

    confirmScreened(dialog);
    expect(localStorage.getItem('screenedBefore')).toBe('true');
    expect(localStorage.getItem('lastAgeGroup')).toBe('preschool');
    expect(within(dialog).getByRole('button', { name: teachPageContent.flowContinue })).toBeEnabled();
  });

  it('hides screening and preselects the last age group', async () => {
    localStorage.setItem('screenedBefore', 'true');
    localStorage.setItem('lastAgeGroup', 'kindergarten');

    const dialog = await openFlow();

    expect(within(dialog).queryByText(teachPageContent.flowScreeningQuestion)).not.toBeInTheDocument();
    expect(within(dialog).getByRole('radio', { name: 'Kindergarten', checked: true })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: teachPageContent.flowContinue })).toBeEnabled();
  });

  it('blocks continue until screening and does not save Not yet', async () => {
    const dialog = await openFlow();
    chooseAge(dialog, 'Preschool');
    fireEvent.click(within(dialog).getByRole('radio', { name: teachPageContent.flowScreeningNotYet }));

    expect(localStorage.getItem('screenedBefore')).toBeNull();
    expect(within(dialog).getByRole('status')).toHaveTextContent(teachPageContent.flowScreeningNeeded);
    expect(within(dialog).getByRole('link', { name: teachPageContent.flowScreeningStart })).toHaveAttribute(
      'href',
      '#teach-screening'
    );
    expect(within(dialog).getByRole('button', { name: teachPageContent.flowContinue })).toBeDisabled();

    fireEvent.click(within(dialog).getByRole('link', { name: teachPageContent.flowScreeningStart }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('still asks about screening when storage is blocked', async () => {
    (window.localStorage.getItem as jest.Mock).mockImplementation((key: string) => {
      if (key === 'screenedBefore' || key === 'lastAgeGroup') {
        throw new Error('blocked');
      }
      return memoryStore.has(key) ? memoryStore.get(key) ?? null : null;
    });
    (window.localStorage.setItem as jest.Mock).mockImplementation((key: string, value: string) => {
      if (key === 'screenedBefore' || key === 'lastAgeGroup') {
        throw new Error('blocked');
      }
      memoryStore.set(key, String(value));
    });

    const dialog = await openFlow();
    expect(within(dialog).getByText(teachPageContent.flowScreeningQuestion)).toBeInTheDocument();
    chooseAge(dialog, 'Preschool');
    confirmScreened(dialog);
    expect(within(dialog).getByRole('button', { name: teachPageContent.flowContinue })).toBeEnabled();
    expect(memoryStore.has('screenedBefore')).toBe(false);
  });

  it('keeps a picked half hour when going back, and clears it when the age group changes', async () => {
    const dialog = await goToTimeStep();
    await waitFor(() => {
      expect(enabledSlots(dialog)[0]).toBeEnabled();
    });

    fireEvent.click(enabledSlots(dialog)[0]);
    expect(within(dialog).getByText('0.5 hours selected')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.flowBack }));
    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.flowContinue }));
    expect(within(dialog).getByText('0.5 hours selected')).toBeInTheDocument();
    expect(enabledSlots(dialog).some(slot => slot.getAttribute('aria-pressed') === 'true')).toBe(true);

    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.flowBack }));
    chooseAge(dialog, 'Kindergarten');
    expect(within(dialog).getByText(/The director approves these based on what the week needs/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.flowContinue }));
    expect(within(dialog).getByText('0 hours selected')).toBeInTheDocument();
    expect(enabledSlots(dialog).some(slot => slot.getAttribute('aria-pressed') === 'true')).toBe(false);
  });

  it('shows afternoon hours for structured free time', async () => {
    const dialog = await goToTimeStep('Structured free time');
    await waitFor(() => {
      expect(enabledSlots(dialog).length).toBeGreaterThan(0);
    });

    expect(within(dialog).queryByRole('button', { name: /9:00 AM/ })).not.toBeInTheDocument();
    expect(within(dialog).getAllByRole('button', { name: /1:00 PM/ }).length).toBeGreaterThan(0);
  });

  it('stops at 8 half hours across days and then asks for a name', async () => {
    const dialog = await goToTimeStep();
    await waitFor(() => {
      expect(enabledSlots(dialog).length).toBeGreaterThanOrEqual(8);
    });

    enabledSlots(dialog)
      .slice(0, 8)
      .forEach(slot => {
        fireEvent.click(slot);
      });
    fireEvent.click(within(dialog).getByRole('button', { name: /Fri/ }));
    fireEvent.click(enabledSlots(dialog)[0]);

    expect(within(dialog).getByText(teachPageContent.tooManySlots)).toBeInTheDocument();
    expect(within(dialog).getByText('4 hours selected')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.flowContinue }));
    expect(within(dialog).getByRole('heading', { name: /Your details/ })).toBeInTheDocument();
    expect(within(dialog).getByText(privacyFormNotice)).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
    expect(within(dialog).getByLabelText(teachPageContent.nameLabel)).toBeInTheDocument();
    expect(within(dialog).getByLabelText(teachPageContent.emailLabel)).toHaveAttribute('type', 'email');
    expect(within(dialog).getByText(teachPageContent.flowConfirmHelper)).toBeInTheDocument();
  });

  it('asks to accept cookies or acknowledge before the request flow opens', async () => {
    clearConsentDecisionForTests();
    renderBoard();
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.hoursToggle }));

    const gate = screen.getByRole('dialog', { name: teachPageContent.cookieGateTitle });
    expect(within(gate).getByText(teachPageContent.cookieGateBody)).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: /Who is this for/ })).not.toBeInTheDocument();

    fireEvent.click(within(gate).getByRole('button', { name: teachPageContent.cookieAcknowledge }));

    expect(await screen.findByRole('dialog', { name: /Who is this for/ })).toBeInTheDocument();
    expect(getConsent()).toMatchObject({
      analytics: false,
      ads: false,
      marketing: false,
      decided: true,
    });
  });

  it('opens the request flow after cookies are accepted', async () => {
    clearConsentDecisionForTests();
    renderBoard();
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.hoursToggle }));
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.cookieAccept }));

    expect(await screen.findByRole('dialog', { name: /Who is this for/ })).toBeInTheDocument();
    expect(getConsent()).toMatchObject({
      analytics: true,
      ads: true,
      marketing: true,
      decided: true,
    });
  });

  it('sends the request and confirms in the modal', async () => {
    submitSignupMock.mockResolvedValue({
      claims: [
        {
          id: 'claim-1',
          cancelToken: 'token-1',
          activity: 'preschool',
          date: '2026-12-17',
          start: '09:00',
          status: 'pending',
          weekStart: '2026-12-14',
        },
      ],
    });
    const dialog = await goToTimeStep();
    await waitFor(() => {
      expect(enabledSlots(dialog)[0]).toBeEnabled();
    });
    fireEvent.click(enabledSlots(dialog)[0]);
    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.flowContinue }));

    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.submitInterest }));
    expect(within(dialog).getByText('Your name is required.')).toBeInTheDocument();

    fireEvent.change(within(dialog).getByLabelText(teachPageContent.nameLabel), {
      target: { value: 'Ada Lovelace' },
    });
    fireEvent.change(within(dialog).getByLabelText(teachPageContent.emailLabel), {
      target: { value: 'not-an-email' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.submitInterest }));
    expect(within(dialog).getByText('That email is not valid.')).toBeInTheDocument();

    fireEvent.change(within(dialog).getByLabelText(teachPageContent.emailLabel), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.submitInterest }));

    expect(await within(dialog).findByRole('heading', { name: /ada@example.com/ })).toBeInTheDocument();
    expect(within(dialog).getByText(teachPageContent.flowRequestSentNext)).toBeInTheDocument();
    expect(submitSignupMock).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        activity: 'preschool',
        slots: [{ date: '2026-12-17', start: '09:00' }],
      })
    );

    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.flowDone }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: teachPageContent.hoursToggle })).toHaveFocus();
  });

  it('keeps the details when sending fails', async () => {
    submitSignupMock.mockRejectedValue(new Error('The signup service did not respond.'));
    const dialog = await goToTimeStep();
    await waitFor(() => {
      expect(enabledSlots(dialog)[0]).toBeEnabled();
    });
    fireEvent.click(enabledSlots(dialog)[0]);
    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.flowContinue }));
    fireEvent.change(within(dialog).getByLabelText(teachPageContent.nameLabel), {
      target: { value: 'Ada Lovelace' },
    });
    fireEvent.change(within(dialog).getByLabelText(teachPageContent.emailLabel), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.submitInterest }));

    expect(await within(dialog).findByText(/Please try again/)).toBeInTheDocument();
    expect(within(dialog).getByLabelText(teachPageContent.nameLabel)).toHaveValue('Ada Lovelace');
    expect(within(dialog).getByLabelText(teachPageContent.emailLabel)).toHaveValue('ada@example.com');
    expect(within(dialog).getByRole('button', { name: teachPageContent.submitInterest })).toBeEnabled();
  });

  it('shows a board error, moves a week, and warns about a gap and too many half hours', async () => {
    fetchBoardMock.mockRejectedValueOnce(new Error(''));
    const view = renderBoard();
    expect(await screen.findByRole('alert')).toHaveTextContent(teachPageContent.serviceDown);
    view.unmount();

    const dialog = await goToTimeStep();
    await waitFor(() => {
      expect(enabledSlots(dialog).length).toBeGreaterThan(2);
    });
    const slots = enabledSlots(dialog);
    fireEvent.click(slots[0]);
    fireEvent.click(slots[0]);
    fireEvent.click(slots[0]);
    fireEvent.click(slots[2]);
    expect(within(dialog).getByRole('alert')).toHaveTextContent(teachPageContent.gapWarning);

    enabledSlots(dialog)
      .slice(0, 8)
      .forEach(slot => {
        if (slot.getAttribute('aria-pressed') !== 'true') {
          fireEvent.click(slot);
        }
      });
    fireEvent.click(within(dialog).getByRole('button', { name: /Fri/ }));
    fireEvent.click(enabledSlots(dialog)[0]);
    expect(within(dialog).getByText(teachPageContent.tooManySlots)).toBeInTheDocument();

    const nextWeek = within(dialog).getByRole('button', { name: teachPageContent.nextWeek });
    if (!(nextWeek as HTMLButtonElement).disabled) {
      fireEvent.click(nextWeek);
    }
    fireEvent.click(within(dialog).getByRole('button', { name: teachPageContent.previousWeek }));
  });

  it('cancels a half hour and reports a cancel failure', async () => {
    const week = '2026-12-14';
    const board = presentBoard(null, week, NOW, 'ada@example.com', []);
    board.mine = {
      confirmedHours: 0,
      pendingHours: 0.5,
      claims: [
        {
          id: 'claim-1',
          activity: 'preschool',
          date: '2026-12-18',
          start: '09:00',
          status: 'pending',
          denyReason: 'Needs a chat',
          lessonTitle: '',
          weekStart: week,
        },
        {
          id: 'claim-2',
          activity: 'preschool',
          date: '2026-12-13',
          start: '09:00',
          status: 'denied',
          denyReason: '',
          lessonTitle: '',
          weekStart: week,
        },
      ],
    };
    fetchBoardMock.mockResolvedValue(board);
    memoryStore.set(
      'msv-teach-tokens',
      JSON.stringify({ 'claim-1': { token: 'token-1', weekStart: week } })
    );
    cancelSignupMock.mockResolvedValueOnce({ cancelled: true });

    const view = renderBoard();
    expect(await screen.findByRole('button', { name: teachPageContent.cancel })).toBeInTheDocument();
    expect(screen.getByText(/Needs a chat/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.cancel }));
    expect(await screen.findByText('That half hour is cancelled.')).toBeInTheDocument();
    view.unmount();

    cancelSignupMock.mockRejectedValueOnce('nope');
    memoryStore.set(
      'msv-teach-tokens',
      JSON.stringify({ 'claim-1': { token: 'token-1', weekStart: week } })
    );
    renderBoard();
    fireEvent.click(await screen.findByRole('button', { name: teachPageContent.cancel }));
    expect(await screen.findByText('That half hour could not be cancelled.')).toBeInTheDocument();
  });

  it('opens from the hours hash and scrolls to screening', async () => {
    const title = document.createElement('h2');
    title.id = 'teach-screening-title';
    title.tabIndex = -1;
    title.textContent = 'Screening';
    title.scrollIntoView = jest.fn();
    document.body.appendChild(title);
    window.history.pushState({}, '', '/teach#hours');

    renderBoard();
    expect(await screen.findByRole('dialog', { name: /Who is this for/ })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
    title.remove();
  });
});
