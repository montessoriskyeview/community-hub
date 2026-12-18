import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { privacyFormNotice } from '../../config/privacyPolicy';
import { teachAgeOptions, teachPageContent } from '../../i18n/pages/teach';
import { submitScreening } from '../../teach/api';
import { createTeachTools } from '../../webmcp/teachTools';
import { TeachScreeningForm } from './TeachScreeningForm';

jest.mock('../../teach/api', () => ({
  submitScreening: jest.fn(),
}));

jest.mock('../../webmcp/teachTools', () => {
  const actual = jest.requireActual('../../webmcp/teachTools');
  return {
    ...actual,
    createTeachTools: (handlers: unknown) => {
      (global as { __teachHandlers?: unknown }).__teachHandlers = handlers;
      return actual.createTeachTools(handlers);
    },
  };
});

const submitScreeningMock = submitScreening as jest.MockedFunction<typeof submitScreening>;

const handlers = () =>
  (
    global as unknown as {
      __teachHandlers: {
        apply: (input: Record<string, unknown>) => { status: string; error?: string };
        send: () => Promise<{ sent: boolean; error?: string }>;
      };
    }
  ).__teachHandlers;

const renderForm = () =>
  render(
    <MemoryRouter>
      <TeachScreeningForm />
    </MemoryRouter>
  );

const fillInterest = () => {
  fireEvent.change(screen.getByLabelText(/Your name/), {
    target: { value: 'Ada Lovelace' },
  });
  fireEvent.change(screen.getByLabelText(/Phone/), {
    target: { value: '7025550100' },
  });
  fireEvent.change(screen.getByLabelText(/Email/), {
    target: { value: 'ada@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/Teaching experience/), {
    target: { value: 'Homeschool parent' },
  });
  fireEvent.click(screen.getByLabelText('Preschool-aged'));
  fireEvent.change(screen.getByLabelText(/When you are available/), {
    target: { value: 'Tuesday mornings' },
  });
};

describe('teaching interest form', () => {
  beforeEach(() => {
    localStorage.clear();
    submitScreeningMock.mockReset();
    class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    window.ResizeObserver = Observer as unknown as typeof ResizeObserver;
  });

  it('offers every age band and the privacy notice', () => {
    render(
      <MemoryRouter>
        <TeachScreeningForm />
      </MemoryRouter>
    );

    expect(screen.getByText(teachPageContent.agesLegend)).toBeInTheDocument();
    teachAgeOptions.forEach(option => {
      expect(screen.getByLabelText(option.label)).toBeInTheDocument();
    });
    expect(screen.getByText(privacyFormNotice)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });

  it('asks for the missing answers, then sends and closes the confirmation', async () => {
    renderForm();
    fireEvent.focus(screen.getByLabelText(/Your name/));
    fireEvent.focus(screen.getByLabelText(/Email/));
    const submit = screen.getByRole('button', { name: teachPageContent.submitInterest });
    if (!(submit instanceof HTMLButtonElement) || submit.form === null) {
      throw new Error('Interest button is not inside a form');
    }
    fireEvent.submit(submit.form);

    expect(await screen.findByRole('alert')).toHaveTextContent('Your name is required.');
    expect(submitScreeningMock).not.toHaveBeenCalled();

    fillInterest();
    submitScreeningMock.mockResolvedValue({ id: 'screen-1' });
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.submitInterest }));

    expect(await screen.findByRole('dialog', { name: teachPageContent.interestSentTitle })).toBeInTheDocument();
    expect(submitScreeningMock).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        ages: 'Preschool-aged',
      })
    );
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.interestSentClose }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('shows the email problem and a service failure', async () => {
    renderForm();
    fillInterest();
    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: 'not-an-email' },
    });
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.submitInterest }));
    expect(await screen.findByRole('alert')).toHaveTextContent('That email is not valid.');

    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: 'ada@example.com' },
    });
    submitScreeningMock.mockRejectedValueOnce(new Error('Please try that again.'));
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.submitInterest }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Please try that again.');

    submitScreeningMock.mockRejectedValueOnce('down');
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.submitInterest }));
    expect(await screen.findByRole('alert')).toHaveTextContent(teachPageContent.serviceDown);
  });

  it('prepares a review from an agent and sends only after that review', async () => {
    renderForm();
    expect(createTeachTools).toBeDefined();

    let invalid: { status: string } = { status: '' };
    act(() => {
      invalid = handlers().apply({ name: 12, ages: ['nope', 'preschool'] });
    });
    expect(invalid.status).toBe('invalid');

    let beforeReview: { sent: boolean; error?: string } = { sent: true };
    await act(async () => {
      beforeReview = await handlers().send();
    });
    expect(beforeReview).toEqual({
      sent: false,
      error: 'Review the teaching interest before sending it.',
    });

    let ready: { status: string } = { status: '' };
    act(() => {
      ready = handlers().apply({
        name: 'Ada Lovelace',
        phone: '7025550100',
        email: 'ada@example.com',
        experience: 'Homeschool parent',
        ages: ['preschool'],
        availability: 'Tuesday mornings',
      });
    });
    expect(ready.status).toBe('reviewing');
    expect(await screen.findByTestId('teach-interest-review')).toBeInTheDocument();

    let finish: (value: { id: string }) => void = () => undefined;
    submitScreeningMock.mockReturnValue(
      new Promise(resolve => {
        finish = resolve;
      })
    );
    let sending: Promise<{ sent: boolean; error?: string }> = Promise.resolve({ sent: false });
    act(() => {
      sending = handlers().send();
    });
    let blocked: { sent: boolean; error?: string } = { sent: true };
    await act(async () => {
      blocked = await handlers().send();
    });
    expect(blocked.error).toBe('A teaching interest is already being sent.');
    await act(async () => {
      finish({ id: 'screen-2' });
      await expect(sending).resolves.toEqual({ sent: true });
    });
  });

  it('closes the sent confirmation when Escape is pressed', async () => {
    renderForm();
    fillInterest();
    submitScreeningMock.mockResolvedValue({ id: 'screen-3' });
    fireEvent.click(screen.getByRole('button', { name: teachPageContent.submitInterest }));
    const dialog = await screen.findByRole('dialog', { name: teachPageContent.interestSentTitle });
    fireEvent.keyDown(dialog, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
