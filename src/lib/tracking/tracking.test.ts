import {
  CONVERSION_ACTIONS,
  GOOGLE_ADS_DESTINATIONS,
  GOOGLE_ANALYTICS_DESTINATIONS,
  GOOGLE_TAG_INSTALLATIONS,
  GOOGLE_TAG_MANAGER_CONTAINERS,
  PRIMARY_GA4_MEASUREMENT_ID,
  ADDITIONAL_GOOGLE_ADS_ID,
  PRIMARY_GOOGLE_ADS_ID,
  UNUSED_GA4_MEASUREMENT_ID,
  googleTagLoaderId,
  googleTagLoaderIds,
  googleTagManagerOwnsGoogleTag,
  googleTagScriptElementId,
  googleTagScriptUrl,
} from './config';
import { sendGtagCommand } from './client';
import { clearMockAnalytics, getMockAnalytics } from './dispatch';
import {
  initializeGoogleTracking,
  resetTrackingOnceKeysForTests,
  sendEventToDestinations,
  trackConversion,
  trackCustomEvent,
  trackPageView,
} from './events';
import { scheduleSharedGoogleTag } from './googleTag';

describe('tracking config', () => {
  it('keeps the live destinations and leaves the unused property off the list', () => {
    expect(GOOGLE_ANALYTICS_DESTINATIONS.map(destination => destination.id)).toEqual([
      PRIMARY_GA4_MEASUREMENT_ID,
    ]);
    expect(GOOGLE_ADS_DESTINATIONS.map(destination => destination.id)).toEqual([
      PRIMARY_GOOGLE_ADS_ID,
      ADDITIONAL_GOOGLE_ADS_ID,
    ]);
    expect(
      GOOGLE_ADS_DESTINATIONS.every(destination => destination.sendPageView === false)
    ).toBe(true);
    expect(GOOGLE_ANALYTICS_DESTINATIONS.map(destination => destination.id)).not.toContain(
      UNUSED_GA4_MEASUREMENT_ID
    );
    expect(GOOGLE_TAG_MANAGER_CONTAINERS).toEqual([]);
    expect(googleTagManagerOwnsGoogleTag()).toBe(false);
    expect(googleTagLoaderId()).toBe(PRIMARY_GA4_MEASUREMENT_ID);
    expect(googleTagLoaderIds()).toEqual([
      PRIMARY_GA4_MEASUREMENT_ID,
      ADDITIONAL_GOOGLE_ADS_ID,
    ]);
    expect(GOOGLE_TAG_INSTALLATIONS).toEqual([
      {
        loaderId: PRIMARY_GA4_MEASUREMENT_ID,
        destinations: [
          {
            id: PRIMARY_GA4_MEASUREMENT_ID,
            sendPageView: false,
            anonymizeIp: true,
          },
          { id: PRIMARY_GOOGLE_ADS_ID, sendPageView: false },
        ],
      },
      {
        loaderId: ADDITIONAL_GOOGLE_ADS_ID,
        destinations: [{ id: ADDITIONAL_GOOGLE_ADS_ID, sendPageView: false }],
      },
    ]);
    expect(googleTagScriptUrl()).toBe(
      `https://www.googletagmanager.com/gtag/js?id=${PRIMARY_GA4_MEASUREMENT_ID}`
    );
    expect(googleTagScriptUrl(ADDITIONAL_GOOGLE_ADS_ID)).toBe(
      `https://www.googletagmanager.com/gtag/js?id=${ADDITIONAL_GOOGLE_ADS_ID}`
    );
    expect(googleTagScriptElementId(PRIMARY_GA4_MEASUREMENT_ID)).toBe(
      'msv-google-tag-G-PY0XJZNFX5'
    );
    expect(googleTagScriptElementId(ADDITIONAL_GOOGLE_ADS_ID)).toBe(
      'msv-google-tag-AW-17350740316'
    );
  });

  it('keeps the existing conversion labels', () => {
    expect(CONVERSION_ACTIONS.email.sendTo).toBe(
      'AW-16665018583/Z8tpCOHniPQaENeBwIo-'
    );
    expect(CONVERSION_ACTIONS.phone.sendTo).toBe(
      'AW-16665018583/mY27CN7niPQaENeBwIo-'
    );
    expect(CONVERSION_ACTIONS.enrollment.sendTo).toBe(
      'AW-16665018583/vFD0CPHVzcgZENeBwIo-'
    );
    expect(CONVERSION_ACTIONS.tourLead.sendTo).toBe(
      'AW-17350740316/DL7BCNCnuNkdENySvdFA'
    );
    expect(CONVERSION_ACTIONS.email.sendTo.startsWith(`${PRIMARY_GOOGLE_ADS_ID}/`)).toBe(
      true
    );
    expect(CONVERSION_ACTIONS.phone.sendTo.startsWith(`${PRIMARY_GOOGLE_ADS_ID}/`)).toBe(
      true
    );
    expect(
      CONVERSION_ACTIONS.enrollment.sendTo.startsWith(`${PRIMARY_GOOGLE_ADS_ID}/`)
    ).toBe(true);
  });
});

describe('tracking API', () => {
  const originalGtag = (window as any).gtag;
  const originalDataLayer = (window as any).dataLayer;

  beforeEach(() => {
    resetTrackingOnceKeysForTests();
    clearMockAnalytics();
    (window as any).dataLayer = [];
    (window as any).gtag = function gtag() {
      (window as any).dataLayer.push(arguments);
    };
  });

  afterEach(() => {
    (window as any).gtag = originalGtag;
    (window as any).dataLayer = originalDataLayer;
  });

  function queuedCommands(): any[][] {
    return ((window as any).dataLayer as any[]).map(entry => Array.from(entry));
  }

  it('sends page views, custom events, and destination-specific events', () => {
    expect(trackPageView('Tour', 'https://montessoriskyeview.com/tour')).toBe(true);
    expect(
      trackCustomEvent('tour_submit', {
        source_page: '/tour',
        child_count: '2',
        program_interest: 'not_specified',
      })
    ).toBe(true);
    expect(
      sendEventToDestinations('conversion', [CONVERSION_ACTIONS.phone.sendTo])
    ).toBe(true);

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events[0]).toMatchObject({
      event: 'page_view',
      page_title: 'Tour',
    });
    expect(events[1]).toEqual({
      event: 'tour_submit',
      source_page: '/tour',
      child_count: '2',
      program_interest: 'not_specified',
    });
    expect(events[2]).toMatchObject({
      event: 'conversion',
      send_to: CONVERSION_ACTIONS.phone.sendTo,
    });
  });

  it('sends configured conversions and can target one destination', () => {
    expect(trackConversion('email')).toBe(true);
    expect(
      trackConversion('enrollment', {
        sendTo: 'AW-16665018583/CUSTOM_ID',
        beacon: true,
      })
    ).toBe(true);

    const conversions = (getMockAnalytics()?.getEvents() || []).filter(
      event => event.event === 'conversion'
    );
    expect(conversions[0]).toEqual({
      event: 'conversion',
      send_to: CONVERSION_ACTIONS.email.sendTo,
      value: 1.0,
      currency: 'USD',
    });
    expect(conversions[1]).toEqual({
      event: 'conversion',
      send_to: 'AW-16665018583/CUSTOM_ID',
      transport_type: 'beacon',
    });
  });

  it('does not send the same onceKey twice', () => {
    expect(trackConversion('phone', { onceKey: 'phone-confirm' })).toBe(true);
    expect(trackConversion('phone', { onceKey: 'phone-confirm' })).toBe(false);
    expect(
      (getMockAnalytics()?.getEvents() || []).filter(
        event => event.event === 'conversion'
      )
    ).toHaveLength(1);
  });

  it('fails gracefully when gtag cannot be used', () => {
    (window as any).gtag = () => {
      throw new Error('blocked');
    };
    expect(sendGtagCommand('event', 'page_view')).toBe(false);
    expect(
      trackCustomEvent('tour_submit', {
        source_page: '/tour',
        child_count: '2',
        program_interest: 'not_specified',
      })
    ).toBe(true);
  });

  it('does not initialize the live tag in the test environment', () => {
    expect(initializeGoogleTracking()).toBe(false);
  });

  it('does not queue a second landing view when the shared tag is scheduled twice', () => {
    const win = window as any;
    win.__msvGoogleTagAbort?.abort();
    delete win.__msvGoogleTagScheduled;
    delete win.__msvGoogleTagRequested;
    delete win.__msvLandingPageView;
    delete win.__msvLandingPageViewQueued;
    delete win.__msvGoogleTagReady;
    scheduleSharedGoogleTag();
    scheduleSharedGoogleTag();
    const pageViews = queuedCommands().filter(
      command => command[0] === 'event' && command[1] === 'page_view'
    );
    expect(pageViews).toHaveLength(1);
    win.__msvGoogleTagAbort?.abort();
  });
});
