/**
 * Tour and contact funnel tracking.
 *
 * Requested brief names map onto live GA4 events:
 * tour_cta_click → select_content, tour_page_view → page_view,
 * tour_form_start → form_start, tour_form_submit → tour_submit,
 * phone_click / email_click → contact_click.
 */

import { StrictMode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import AnalyticsRouteTracker from '../../components/shared/AnalyticsRouteTracker';
import { FormActionButton } from '../../components/shared/FormActionButton';
import { MobileHeroCTA } from '../../components/shared/MobileHeroCTA';
import EmailAddress from '../../components/shared/EmailAddress';
import { PhoneContact } from '../../components/shared/PhoneContact';
import TourPage from '../../views/Tour/TourPage';
import {
  clearMockAnalytics,
  getMockAnalytics,
  trackTourCtaClick,
  trackTourFormStart,
} from '../../utils/analytics';
import { resetTrackingOnceKeysForTests } from '../../lib/tracking/once';
import { email, phone } from '../../config/publicCopy';
import { TOUR_SUBMIT_EVENT } from '../../tour/analytics';

const jsonResponse = (status: number, body: unknown) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

describe('tour and contact funnel tracking', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    clearMockAnalytics();
    resetTrackingOnceKeysForTests();
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
    document.title = 'Tour';
    delete (window as any).__msvLandingPageView;
    delete (window as any).__msvLandingPageViewQueued;
    delete (window as any).__msvGoogleTagReady;
  });

  afterEach(() => {
    clearMockAnalytics();
  });

  it('records one Book a Tour CTA with a location and no lead event', () => {
    render(
      <MemoryRouter>
        <FormActionButton to="/tour" ctaLocation="home_hero">
          Book a tour
        </FormActionButton>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('link', { name: 'Book a tour' }));

    expect(getMockAnalytics()?.getEvents()).toEqual([
      {
        event: 'select_content',
        content_type: 'cta',
        cta_name: 'book_tour',
        cta_location: 'home_hero',
        destination: '/tour',
      },
    ]);
    expect(
      getMockAnalytics()?.getEvents().some(event => event.event === 'tour_cta_click')
    ).toBe(false);
  });

  it('records a second CTA click as a second hit', () => {
    render(
      <MemoryRouter>
        <FormActionButton to="/tour" ctaLocation="header">
          Book a tour
        </FormActionButton>
      </MemoryRouter>
    );

    const link = screen.getByRole('link', { name: 'Book a tour' });
    fireEvent.click(link);
    fireEvent.click(link);

    expect(
      getMockAnalytics()?.getEvents().filter(event => event.event === 'select_content')
    ).toHaveLength(2);
  });

  it('sends one page_view for /tour and does not send tour_page_view', () => {
    render(
      <MemoryRouter initialEntries={['/tour']}>
        <AnalyticsRouteTracker />
      </MemoryRouter>
    );

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      event: 'page_view',
      page_path: '/tour',
    });
    expect(events.some(event => event.event === 'tour_page_view')).toBe(false);
  });

  it('does not send a second tour page_view when Strict Mode runs the effect twice', () => {
    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/tour']}>
          <AnalyticsRouteTracker />
        </MemoryRouter>
      </StrictMode>
    );

    expect(getMockAnalytics()?.getEvents()).toHaveLength(1);
  });

  it('records the first tour form focus once and ignores later focuses', () => {
    render(
      <MemoryRouter>
        <TourPage />
      </MemoryRouter>
    );

    fireEvent.focus(screen.getByLabelText('Your name (required)'));
    fireEvent.focus(screen.getByLabelText('Phone (required)'));
    fireEvent.focus(screen.getByLabelText('Email (required)'));

    expect(
      getMockAnalytics()?.getEvents().filter(event => event.event === 'form_start')
    ).toEqual([{ event: 'form_start', form_name: 'tour' }]);
  });

  it('does not count a validation failure as a tour submit', () => {
    render(
      <MemoryRouter>
        <TourPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Send tour request' }));

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events.some(event => event.event === TOUR_SUBMIT_EVENT)).toBe(false);
    expect(events.some(event => event.event === 'conversion')).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('records tour_submit only after the server accepts the request', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));
    render(
      <MemoryRouter>
        <TourPage />
      </MemoryRouter>
    );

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
      { target: { value: '2' } }
    );
    fireEvent.click(screen.getByRole('button', { name: 'Send tour request' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm and send' }));

    expect(await screen.findByText(/reach out within 2 business days/i)).toBeInTheDocument();

    const submits =
      getMockAnalytics()?.getEvents().filter(event => event.event === TOUR_SUBMIT_EVENT) ??
      [];
    expect(submits).toHaveLength(1);
    expect(JSON.stringify(submits)).not.toMatch(/ada@example.com|7025550100|Ada Lovelace/);
  });

  it('does not count an unsuccessful submit as a conversion', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(503, { ok: false, smtpFailed: true, phone, email })
    );
    render(
      <MemoryRouter>
        <TourPage />
      </MemoryRouter>
    );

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
      { target: { value: '2' } }
    );
    fireEvent.click(screen.getByRole('button', { name: 'Send tour request' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm and send' }));

    expect(await screen.findByTestId('tour-smtp-failure')).toBeInTheDocument();
    const events = getMockAnalytics()?.getEvents() || [];
    expect(events.some(event => event.event === TOUR_SUBMIT_EVENT)).toBe(false);
    expect(events.some(event => event.event === 'conversion')).toBe(false);
  });

  it('tracks phone and email clicks as contact_click without the number or address', () => {
    render(
      <>
        <PhoneContact ctaLocation="contact" />
        <EmailAddress ctaLocation="contact" />
      </>
    );

    fireEvent.click(screen.getByRole('link', { name: /call skye view/i }));
    fireEvent.click(screen.getByRole('link', { name: email }));

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events).toEqual([
      { event: 'contact_click', method: 'phone', cta_location: 'contact' },
      {
        event: 'conversion',
        send_to: 'AW-16665018583/mY27CN7niPQaENeBwIo-',
      },
      { event: 'contact_click', method: 'email', cta_location: 'contact' },
      {
        event: 'conversion',
        send_to: 'AW-16665018583/Z8tpCOHniPQaENeBwIo-',
        value: 1.0,
        currency: 'USD',
      },
    ]);
    expect(JSON.stringify(events)).not.toContain(phone);
    expect(JSON.stringify(events)).not.toContain('@');
    expect(events.some(event => event.event === 'phone_click')).toBe(false);
    expect(events.some(event => event.event === 'email_click')).toBe(false);
  });

  it('tracks the mobile bar tour and call controls', () => {
    render(
      <MemoryRouter>
        <MobileHeroCTA />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('link', { name: 'Book a tour' }));
    fireEvent.click(screen.getByRole('link', { name: /call skye view/i }));

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events).toEqual(
      expect.arrayContaining([
        {
          event: 'select_content',
          content_type: 'cta',
          cta_name: 'book_tour',
          cta_location: 'mobile_bar',
          destination: '/tour',
        },
        { event: 'contact_click', method: 'phone', cta_location: 'mobile_bar' },
      ])
    );
  });

  it('keeps helper aliases on the live event names', () => {
    trackTourCtaClick('faq');
    trackTourFormStart();
    trackTourFormStart();

    expect(getMockAnalytics()?.getEvents()).toEqual([
      {
        event: 'select_content',
        content_type: 'cta',
        cta_name: 'book_tour',
        cta_location: 'faq',
        destination: '/tour',
      },
      { event: 'form_start', form_name: 'tour' },
    ]);
  });
});
