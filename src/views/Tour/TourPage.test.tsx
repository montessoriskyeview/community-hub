import { fireEvent, render, screen, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import {
  area,
  email,
  phone,
  privacySentence,
} from '../../config/publicCopy';
import { privacyFormNotice } from '../../config/privacyPolicy';
import { clearMockAnalytics, getMockAnalytics } from '../../utils/analytics';
import { TOUR_SUBMIT_EVENT } from '../../tour/analytics';
import {
  TOUR_CONFIRMATION_SENTENCE,
  TOUR_CONFIRM_EDIT,
  TOUR_CONFIRM_LEAD,
  TOUR_CONFIRM_SEND,
  TOUR_CONFIRM_SENDING,
  TOUR_CONFIRM_TITLE,
  TOUR_CONSENT,
  TOUR_ENDPOINT,
  TOUR_PAPERWORK,
  TOUR_REPLY,
} from '../../tour/copy';
import { tourFieldMessages } from '../../tour/validate';
import TourPage from './TourPage';

const streetAddress =
  /\b\d{1,6}\s+[A-Za-z0-9.'-]+\s+(Street|St\.?|Avenue|Ave\.?|Road|Rd\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Lane|Ln\.?|Way|Court|Ct\.?|Circle|Cir\.?|Place|Pl\.?)\b/i;

const renderTour = () =>
  render(
    <BrowserRouter>
      <TourPage />
    </BrowserRouter>
  );

const fillRequired = () => {
  fireEvent.change(screen.getByLabelText('Your name (required)'), {
    target: { value: 'Ada Lovelace' },
  });
  fireEvent.change(screen.getByLabelText('Phone (required)'), {
    target: { value: '7025550100' },
  });
  fireEvent.change(screen.getByLabelText('Email (required)'), {
    target: { value: 'ada@example.com' },
  });
  fireEvent.change(
    screen.getByLabelText('How many children do you want to enroll? (required)'),
    {
      target: { value: '2' },
    }
  );
};

const jsonResponse = (status: number, body: unknown) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

const openConfirm = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Send tour request' }));
  return screen.findByRole('dialog', { name: TOUR_CONFIRM_TITLE });
};

const confirmSend = async () => {
  await openConfirm();
  fireEvent.click(screen.getByRole('button', { name: TOUR_CONFIRM_SEND }));
};

describe('Book a Tour page', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    clearMockAnalytics();
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('shows the tour request, consent, and the area with the privacy sentence', () => {
    renderTour();
    expect(screen.getByRole('heading', { level: 1, name: 'Book a tour' })).toBeInTheDocument();
    expect(screen.getByText(TOUR_REPLY)).toBeInTheDocument();
    expect(screen.getByText(TOUR_PAPERWORK)).toBeInTheDocument();
    expect(screen.getByText(TOUR_CONSENT)).toBeInTheDocument();
    expect(screen.getAllByText(privacyFormNotice).length).toBeGreaterThan(0);
    screen.getAllByRole('link', { name: 'Privacy' }).forEach(link => {
      expect(link).toHaveAttribute('href', '/privacy');
    });
    const location = within(screen.getByTestId('tour-location'));
    expect(location.getByText(area)).toBeInTheDocument();
    expect(location.getByText(privacySentence)).toBeInTheDocument();
    expect(screen.getByLabelText('Your name (required)')).toBeRequired();
    expect(screen.getByLabelText('Phone (required)')).toBeRequired();
    expect(screen.getByLabelText('Email (required)')).toBeRequired();
    expect(
      screen.getByLabelText('How many children do you want to enroll? (required)')
    ).toBeRequired();
    expect(screen.getByRole('option', { name: '6+' })).toBeInTheDocument();
    expect(screen.getByLabelText('Part-time')).toBeInTheDocument();
    expect(screen.getByLabelText('Full-time')).toBeInTheDocument();
    expect(screen.getByLabelText('Drop-in')).toBeInTheDocument();
    expect(screen.getByLabelText('Not sure')).toBeInTheDocument();
    expect(screen.queryByText(TOUR_CONFIRMATION_SENTENCE)).not.toBeInTheDocument();
    const pageText = screen.getByTestId('tour-page').textContent ?? '';
    expect(pageText).not.toMatch(streetAddress);
    expect(pageText).not.toMatch(/\b(tuition|payments?|fees?|billing|pricing|refunds?)\b/i);
    expect(screen.getByTestId('tour-page').textContent).not.toMatch(
      /latitude|longitude|\$400|Venmo|11:30/
    );
  });

  it('blocks submit until the required fields are filled', () => {
    renderTour();
    fireEvent.click(screen.getByRole('button', { name: 'Send tour request' }));
    expect(screen.getByText(tourFieldMessages.parentName)).toBeInTheDocument();
    expect(screen.getByText(tourFieldMessages.phone)).toBeInTheDocument();
    expect(screen.getByText(tourFieldMessages.emailMissing)).toBeInTheDocument();
    expect(screen.getByText(tourFieldMessages.childCount)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      getMockAnalytics()?.getEvents().some(event => event.event === TOUR_SUBMIT_EVENT)
    ).toBe(false);
    expect(
      getMockAnalytics()?.getEvents().some(event => event.event === 'conversion')
    ).toBe(false);
    expect(screen.queryByText(TOUR_CONFIRMATION_SENTENCE)).not.toBeInTheDocument();
  });

  it('shows the phone and email for confirmation and waits to send', async () => {
    renderTour();
    fillRequired();
    fireEvent.change(screen.getByLabelText('Phone (required)'), {
      target: { value: '702-555-0199' },
    });
    fireEvent.change(screen.getByLabelText('Email (required)'), {
      target: { value: 'Ada@Example.com' },
    });
    const dialog = await openConfirm();

    expect(dialog).toHaveTextContent(TOUR_CONFIRM_LEAD);
    expect(dialog).toHaveTextContent('702-555-0199');
    expect(dialog).toHaveTextContent('ada@example.com');
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: TOUR_CONFIRM_EDIT }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Phone (required)')).toHaveValue('702-555-0199');
    expect(screen.getByLabelText('Email (required)')).toHaveValue('Ada@Example.com');
  });

  it('closes the confirmation without sending when Escape is pressed', async () => {
    renderTour();
    fillRequired();
    const dialog = await openConfirm();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows the 2-business-day sentence and tracks a successful submit', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { ok: true, confirmation: TOUR_CONFIRMATION_SENTENCE })
    );
    renderTour();
    fillRequired();
    fireEvent.click(screen.getByLabelText('Part-time'));
    await confirmSend();

    expect(await screen.findByText(TOUR_CONFIRMATION_SENTENCE)).toBeInTheDocument();
    expect(screen.getByTestId('tour-confirmation')).toHaveTextContent(phone);
    expect(screen.getByTestId('tour-confirmation')).toHaveTextContent(email);
    expect(fetchMock).toHaveBeenCalledWith(
      TOUR_ENDPOINT,
      expect.objectContaining({ method: 'POST' })
    );
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({
      parentName: 'Ada Lovelace',
      email: 'ada@example.com',
      childCount: '2',
      programInterest: 'Part-time',
    });
    expect(body.streetAddress).toBeUndefined();
    expect(body.latitude).toBeUndefined();

    const tracked =
      getMockAnalytics()
        ?.getEvents()
        .filter(event => event.event === TOUR_SUBMIT_EVENT) ?? [];
    expect(tracked).toEqual([
      {
        event: TOUR_SUBMIT_EVENT,
        source_page: '/tour',
        child_count: '2',
        program_interest: 'Part-time',
      },
    ]);
    expect(JSON.stringify(tracked)).not.toMatch(/latitude|longitude|89149|street|@/i);
    expect(
      getMockAnalytics()
        ?.getEvents()
        .filter(event => event.event === 'conversion')
    ).toEqual([
      {
        event: 'conversion',
        send_to: 'AW-17350740316/DL7BCNCnuNkdENySvdFA',
      },
    ]);
  });

  it('shows Hannah’s phone and email when SMTP fails', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(503, {
        ok: false,
        smtpFailed: true,
        phone,
        email,
      })
    );
    renderTour();
    fillRequired();
    await confirmSend();

    const alert = await screen.findByTestId('tour-smtp-failure');
    expect(alert).toHaveTextContent('We could not send your tour request by email.');
    expect(within(alert).getByRole('link', { name: phone })).toHaveAttribute(
      'href',
      'tel:7605340671'
    );
    expect(within(alert).getByRole('link', { name: email })).toHaveAttribute(
      'href',
      expect.stringMatching(new RegExp(`^mailto:${email}`))
    );
    expect(screen.queryByText(TOUR_CONFIRMATION_SENTENCE)).not.toBeInTheDocument();
    expect(screen.getByLabelText('Your name (required)')).toHaveValue('Ada Lovelace');
    expect(getMockAnalytics()?.getEvents().some(event => event.event === TOUR_SUBMIT_EVENT)).toBe(
      false
    );
    expect(getMockAnalytics()?.getEvents().some(event => event.event === 'conversion')).toBe(
      false
    );
  });

  it('shows Hannah’s phone and email when the mail request cannot be sent', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    renderTour();
    fillRequired();
    await confirmSend();

    const alert = await screen.findByTestId('tour-smtp-failure');
    expect(within(alert).getByRole('link', { name: phone })).toBeInTheDocument();
    expect(within(alert).getByRole('link', { name: email })).toBeInTheDocument();
    expect(screen.queryByText(TOUR_CONFIRMATION_SENTENCE)).not.toBeInTheDocument();
    expect(
      getMockAnalytics()?.getEvents().some(event => event.event === TOUR_SUBMIT_EVENT)
    ).toBe(false);
    expect(
      getMockAnalytics()?.getEvents().some(event => event.event === 'conversion')
    ).toBe(false);
  });

  it('keeps the confirmation open while the tour request is sending', async () => {
    let resolveFetch: (value: ReturnType<typeof jsonResponse>) => void = () => undefined;
    fetchMock.mockReturnValue(
      new Promise(resolve => {
        resolveFetch = resolve;
      })
    );
    renderTour();
    fillRequired();
    await confirmSend();

    const sending = screen.getByRole('button', { name: TOUR_CONFIRM_SENDING });
    expect(sending).toBeDisabled();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    fireEvent.click(screen.getByTestId('tour-confirm-backdrop'));
    expect(screen.getByRole('dialog', { name: TOUR_CONFIRM_TITLE })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveFetch(jsonResponse(200, { ok: true, confirmation: TOUR_CONFIRMATION_SENTENCE }));
    expect(await screen.findByText(TOUR_CONFIRMATION_SENTENCE)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('highlights a field the server rejected and clears that note when it is edited', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, {
        ok: false,
        fields: { phone: tourFieldMessages.phone },
      })
    );
    renderTour();
    fillRequired();
    fireEvent.focus(screen.getByLabelText('Your name (required)'));
    fireEvent.focus(screen.getByLabelText('Phone (required)'));
    await confirmSend();

    expect(await screen.findByText(tourFieldMessages.phone)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Phone (required)'), {
      target: { value: '7025550199' },
    });
    expect(screen.queryByText(tourFieldMessages.phone)).not.toBeInTheDocument();
  });

  it('tracks a call from the confirmation', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));
    renderTour();
    fillRequired();
    await confirmSend();
    const confirmation = await screen.findByTestId('tour-confirmation');
    fireEvent.click(within(confirmation).getByRole('link', { name: phone }));
    expect(confirmation).toHaveTextContent(TOUR_CONFIRMATION_SENTENCE);
    expect(getMockAnalytics()?.getEvents()).toEqual(
      expect.arrayContaining([
        { event: 'contact_click', method: 'phone', cta_location: 'tour' },
      ])
    );
  });

  it('tracks the first form focus once', () => {
    renderTour();
    fireEvent.focus(screen.getByLabelText('Your name (required)'));
    fireEvent.focus(screen.getByLabelText('Email (required)'));
    expect(
      getMockAnalytics()?.getEvents().filter(event => event.event === 'form_start')
    ).toEqual([{ event: 'form_start', form_name: 'tour' }]);
  });
});
