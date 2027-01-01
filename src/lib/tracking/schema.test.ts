import {
  ANALYTICS_EVENTS,
  REQUESTED_EVENT_MAP,
  type AnalyticsEventName,
  type IAnalyticsEventMap,
} from './schema';
import {
  clearMockAnalytics,
  getMockAnalytics,
  trackTypedEvent,
} from '../../utils/analytics';

describe('analytics event catalog', () => {
  afterEach(() => {
    clearMockAnalytics();
  });

  it('maps every key to a unique GA4 event name', () => {
    const names = Object.values(ANALYTICS_EVENTS);
    expect(new Set(names).size).toBe(names.length);
    expect(ANALYTICS_EVENTS).toEqual({
      pageView: 'page_view',
      tourSubmit: 'tour_submit',
      teachFormSubmit: 'teach_form_submit',
      contactClick: 'contact_click',
      selectContent: 'select_content',
      formStart: 'form_start',
      formField: 'form_field',
      webVitals: 'web_vitals',
      conversion: 'conversion',
    });
  });

  it('maps requested funnel names onto live events and omits duplicates', () => {
    expect(REQUESTED_EVENT_MAP.tour_cta_click.liveEvent).toBe('select_content');
    expect(REQUESTED_EVENT_MAP.tour_form_start.liveEvent).toBe('form_start');
    expect(REQUESTED_EVENT_MAP.tour_form_submit.liveEvent).toBe('tour_submit');
    expect(REQUESTED_EVENT_MAP.phone_click.liveEvent).toBe('contact_click');
    expect(REQUESTED_EVENT_MAP.email_click.liveEvent).toBe('contact_click');
    expect(Object.keys(REQUESTED_EVENT_MAP)).not.toContain('tour_page_view');
    expect(Object.keys(REQUESTED_EVENT_MAP)).not.toContain(
      'tour_booking_complete'
    );
    expect(Object.values(ANALYTICS_EVENTS)).not.toContain('tour_page_view');
    expect(Object.values(ANALYTICS_EVENTS)).not.toContain('phone_click');
    expect(Object.values(ANALYTICS_EVENTS)).not.toContain('email_click');
  });

  it('routes a typed event through the environment-aware sink', () => {
    const mock = getMockAnalytics();
    expect(mock).not.toBeNull();

    trackTypedEvent(ANALYTICS_EVENTS.contactClick, {
      method: 'email',
      cta_location: 'footer',
    });

    expect(mock?.getEvents()).toEqual([
      { event: 'contact_click', method: 'email', cta_location: 'footer' },
    ]);
  });

  it('routes a discriminated select_content variant through the sink', () => {
    const mock = getMockAnalytics();

    trackTypedEvent(ANALYTICS_EVENTS.selectContent, {
      content_type: 'cta',
      cta_name: 'book_tour',
      cta_location: 'home_hero',
      destination: '/tour',
    });

    expect(mock?.getEvents()).toEqual([
      {
        event: 'select_content',
        content_type: 'cta',
        cta_name: 'book_tour',
        cta_location: 'home_hero',
        destination: '/tour',
      },
    ]);
  });
});

/**
 * Compile-time guarantees for the typed dispatcher. `npm run validate`
 * (tsc --noEmit) verifies these. The function is intentionally never
 * executed; each @ts-expect-error must stay a real type error.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function typeLevelChecks(): void {
  trackTypedEvent(ANALYTICS_EVENTS.contactClick, { method: 'email' });

  // @ts-expect-error method must be 'phone' | 'email'
  trackTypedEvent('contact_click', { method: 'fax' });

  // @ts-expect-error contact_click requires a method
  trackTypedEvent('contact_click', {});

  // @ts-expect-error unknown event names are rejected
  trackTypedEvent('totally_made_up', {});

  // @ts-expect-error tour_submit requires child_count and program_interest
  trackTypedEvent('tour_submit', { source_page: '/tour' });

  // @ts-expect-error an enrollment select_content needs item_id
  trackTypedEvent('select_content', {
    content_type: 'enrollment',
    cta_location: 'registration',
  });

  const name: AnalyticsEventName = 'conversion';
  const params: IAnalyticsEventMap['conversion'] = { send_to: 'AW-x/y' };
  trackTypedEvent(name, params);
}
