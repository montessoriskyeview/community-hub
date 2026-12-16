import { fireEvent, render, screen, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import {
  area,
  email,
  phone,
  privacySentence,
  statusBanner,
} from '../../config/publicCopy';
import { clearMockAnalytics, getMockAnalytics } from '../../utils/analytics';
import { TOUR_SUBMIT_EVENT } from '../../tour/analytics';
import {
  TOUR_CONFIRMATION_SENTENCE,
  TOUR_CONSENT,
  TOUR_ENDPOINT,
  TOUR_PAPERWORK,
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

const tourForm = () => within(screen.getByTestId('tour-page'));

const fillRequired = () => {
  fireEvent.change(screen.getByLabelText(/Your name/i), {
    target: { value: 'Ada Lovelace' },
  });
  fireEvent.change(screen.getByLabelText(/^Phone/i), {
    target: { value: '7025550100' },
  });
  fireEvent.change(screen.getByLabelText(/^Email/i), {
    target: { value: 'ada@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/How many children/i), {
    target: { value: '2' },
  });
};

const jsonResponse = (status: number, body: unknown) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

describe('Book a Tour page', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    clearMockAnalytics();
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('shows the tour request, consent, and the area with the privacy sentence', () => {
    renderTour();
    const page = within(screen.getByTestId('tour-page'));
    expect(page.getByRole('heading', { level: 1, name: 'Book a tour' })).toBeInTheDocument();
    expect(page.getByText(statusBanner)).toBeInTheDocument();
    expect(page.getByText(TOUR_PAPERWORK)).toBeInTheDocument();
    expect(page.getByText(TOUR_CONSENT)).toBeInTheDocument();
    const location = within(page.getByTestId('tour-location'));
    expect(location.getByText(area)).toBeInTheDocument();
    expect(location.getByText(privacySentence)).toBeInTheDocument();
    expect(page.getByLabelText(/Your name/i)).toBeRequired();
    expect(page.getByLabelText(/^Phone/i)).toBeRequired();
    expect(page.getByLabelText(/^Email/i)).toBeRequired();
    expect(page.getByLabelText(/How many children/i)).toBeRequired();
    expect(page.getByRole('option', { name: '6+' })).toBeInTheDocument();
    expect(page.getByLabelText('Part-time')).toBeInTheDocument();
    expect(page.getByLabelText('Full-time')).toBeInTheDocument();
    expect(page.getByLabelText('Drop-in')).toBeInTheDocument();
    expect(page.getByLabelText('Not sure')).toBeInTheDocument();
    expect(page.queryByText(TOUR_CONFIRMATION_SENTENCE)).not.toBeInTheDocument();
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
    expect(screen.queryByText(TOUR_CONFIRMATION_SENTENCE)).not.toBeInTheDocument();
  });

  it('shows the 2-business-day sentence and tracks a successful submit', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { ok: true, confirmation: TOUR_CONFIRMATION_SENTENCE })
    );
    renderTour();
    fillRequired();
    fireEvent.click(tourForm().getByLabelText('Part-time'));
    fireEvent.click(tourForm().getByRole('button', { name: 'Send tour request' }));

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
    fireEvent.click(screen.getByRole('button', { name: 'Send tour request' }));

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
    expect(tourForm().getByLabelText(/Your name/i)).toHaveValue('Ada Lovelace');
    expect(getMockAnalytics()?.getEvents().some(event => event.event === TOUR_SUBMIT_EVENT)).toBe(
      false
    );
  });

  it('shows Hannah’s phone and email when the mail request cannot be sent', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    renderTour();
    fillRequired();
    fireEvent.click(screen.getByRole('button', { name: 'Send tour request' }));

    const alert = await screen.findByTestId('tour-smtp-failure');
    expect(within(alert).getByRole('link', { name: phone })).toBeInTheDocument();
    expect(within(alert).getByRole('link', { name: email })).toBeInTheDocument();
    expect(screen.queryByText(TOUR_CONFIRMATION_SENTENCE)).not.toBeInTheDocument();
  });
});
