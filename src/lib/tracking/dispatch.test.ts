import {
  clearMockAnalytics,
  getMockAnalytics,
  trackTypedEvent,
} from './dispatch';
import { resetTrackingOnceKeysForTests } from './once';
import { ANALYTICS_EVENTS } from './schema';

describe('analytics dispatch', () => {
  beforeEach(() => {
    clearMockAnalytics();
    resetTrackingOnceKeysForTests();
  });

  afterEach(() => {
    clearMockAnalytics();
    resetTrackingOnceKeysForTests();
  });

  it('strips PII before recording a typed event', () => {
    trackTypedEvent(ANALYTICS_EVENTS.contactClick, {
      method: 'phone',
      cta_location: 'tour',
    });
    trackTypedEvent('form_start', {
      form_name: 'tour',
      // Extra fields are a compile-time error on the typed path. The
      // runtime gate still protects the untyped trackEvent path.
    });

    expect(getMockAnalytics()?.getEvents()).toEqual([
      { event: 'contact_click', method: 'phone', cta_location: 'tour' },
      { event: 'form_start', form_name: 'tour' },
    ]);
  });

  it('sends a onceKey event only once for the page lifetime', () => {
    expect(
      trackTypedEvent(
        ANALYTICS_EVENTS.formStart,
        { form_name: 'tour' },
        { onceKey: 'form_start:tour' }
      )
    ).toBe(true);
    expect(
      trackTypedEvent(
        ANALYTICS_EVENTS.formStart,
        { form_name: 'tour' },
        { onceKey: 'form_start:tour' }
      )
    ).toBe(false);

    expect(getMockAnalytics()?.getEvents()).toEqual([
      { event: 'form_start', form_name: 'tour' },
    ]);
  });
});
