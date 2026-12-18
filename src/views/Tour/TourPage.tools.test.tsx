import { act, fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { submitTourRequest } from '../../tour/api';
import { createTourTools } from '../../webmcp/tourTools';
import TourPage from './TourPage';

jest.mock('../../tour/api', () => ({
  submitTourRequest: jest.fn(),
  TourSubmitError: class TourSubmitError extends Error {
    smtpFailed = true;
    fields = {};
    phone = '';
    email = '';
  },
}));

jest.mock('../../webmcp/tourTools', () => {
  const actual = jest.requireActual('../../webmcp/tourTools');
  return {
    ...actual,
    createTourTools: (handlers: unknown) => {
      (global as { __tourHandlers?: unknown }).__tourHandlers = handlers;
      return actual.createTourTools(handlers);
    },
  };
});

const submitMock = submitTourRequest as jest.MockedFunction<typeof submitTourRequest>;

const handlers = () =>
  (
    global as unknown as {
      __tourHandlers: {
        apply: (input: Record<string, unknown>) => { status: string };
        send: () => Promise<{ sent: boolean; error?: string }>;
      };
    }
  ).__tourHandlers;

describe('tour request tools', () => {
  beforeEach(() => {
    submitMock.mockReset();
  });

  it('reviews a request before sending and refuses a second send while one is going out', async () => {
    render(
      <BrowserRouter>
        <TourPage />
      </BrowserRouter>
    );
    expect(createTourTools).toBeDefined();

    expect(handlers().apply({ parentName: 4 }).status).toBe('invalid');
    const before = await handlers().send();
    expect(before.sent).toBe(false);

    let ready: { status: string } = { status: '' };
    act(() => {
      ready = handlers().apply({
        parentName: 'Ada Lovelace',
        phone: '7025550100',
        email: 'ada@example.com',
        childCount: '2',
        childAges: '',
        programInterest: 'Part-time',
        preferredTimes: '',
        heardAbout: '',
        message: '',
      });
    });
    expect(ready.status).toBe('reviewing');

    let finish: () => void = () => undefined;
    submitMock.mockReturnValue(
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
    expect(blocked.error).toBe('A tour request is already being sent.');
    await act(async () => {
      finish();
      await expect(sending).resolves.toEqual({ sent: true });
    });

    fireEvent.click(screen.getByRole('link', { name: '(760) 534-0671' }));
  });
});
