import { ADDITIONAL_GOOGLE_ADS_ID } from '../../lib/tracking/config';
import {
  GA4_MEASUREMENT_ID,
  GOOGLE_ADS_ID,
  HOME_IDLE_TIMEOUT_MS,
  HOME_MIN_DELAY_MS,
  ROUTE_IDLE_TIMEOUT_MS,
  googleTagSchedule,
  isAnalyticsHost,
  collectAcquisition,
  scheduleSharedGoogleTag,
} from '../../utils/googleTag';

interface IIdleJob {
  cb: () => void;
  timeout?: number;
}

describe('google tag schedule', () => {
  const idleJobs: IIdleJob[] = [];
  let appendSpy: jest.SpyInstance;
  let originalGtag: unknown;
  let originalDataLayer: unknown[];

  const analyticsWindow = () => window as any;

  beforeEach(() => {
    jest.useFakeTimers();
    idleJobs.length = 0;
    originalGtag = (window as any).gtag;
    originalDataLayer = (window as any).dataLayer;
    const win = analyticsWindow();
    win.__msvGoogleTagAbort?.abort();
    delete win.__msvGoogleTagScheduled;
    delete win.__msvGoogleTagRequested;
    delete win.__msvLandingPageView;
    delete win.__msvLandingPageViewQueued;
    delete win.__msvGoogleTagReady;
    delete win.__msvGoogleTagAbort;
    delete win.gtag;
    win.dataLayer = [];
    win.requestIdleCallback = (
      cb: () => void,
      options?: { timeout?: number }
    ) => {
      idleJobs.push({ cb, timeout: options?.timeout });
      return idleJobs.length;
    };
    appendSpy = jest
      .spyOn(document.head, 'appendChild')
      .mockImplementation(node => node);
    window.history.pushState({}, '', '/');
    document.title = 'Home title';
  });

  afterEach(() => {
    analyticsWindow().__msvGoogleTagAbort?.abort();
    appendSpy.mockRestore();
    (window as any).gtag = originalGtag;
    (window as any).dataLayer = originalDataLayer;
    if (Array.isArray(originalDataLayer)) {
      originalDataLayer.length = 0;
    }
    delete (window as any).requestIdleCallback;
    (window.localStorage.getItem as jest.Mock).mockReset();
    jest.useRealTimers();
    window.history.pushState({}, '', '/');
  });

  function queuedCommands(): any[][] {
    return analyticsWindow().dataLayer.map((entry: any) => Array.from(entry));
  }

  function appendedSources(): string[] {
    return appendSpy.mock.calls.map(call => (call[0] as HTMLScriptElement).src);
  }

  it('keeps analytics off local hosts', () => {
    expect(isAnalyticsHost('montessoriskyeview.com')).toBe(true);
    expect(isAnalyticsHost('www.montessoriskyeview.com')).toBe(true);
    expect(isAnalyticsHost('deploy-preview-1.netlify.app')).toBe(false);
    expect(isAnalyticsHost('localhost')).toBe(false);
    expect(isAnalyticsHost('127.0.0.1')).toBe(false);
    expect(isAnalyticsHost('0.0.0.0')).toBe(false);
  });

  it('gives the homepage a minimum delay and a bounded idle wait', () => {
    expect(googleTagSchedule('/')).toEqual({
      minDelayMs: HOME_MIN_DELAY_MS,
      idleTimeoutMs: HOME_IDLE_TIMEOUT_MS,
    });
    expect(googleTagSchedule('/contact')).toEqual({
      minDelayMs: 0,
      idleTimeoutMs: ROUTE_IDLE_TIMEOUT_MS,
    });
  });

  it('queues consent, both destinations, and one landing page view before any download', () => {
    window.history.pushState({}, '', '/?utm_source=newsletter');
    scheduleSharedGoogleTag();

    const commands = queuedCommands();
    expect(commands[0][0]).toBe('consent');
    expect(commands[0][1]).toBe('default');
    expect(commands[0][2]).toMatchObject({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    const configAt = commands.findIndex(command => command[0] === 'config');
    const pageAt = commands.findIndex(
      command => command[0] === 'event' && command[1] === 'page_view'
    );
    expect(configAt).toBeGreaterThan(0);
    expect(pageAt).toBeGreaterThan(configAt);
    expect(commands.map(command => command[1])).toEqual(
      expect.arrayContaining([
        GA4_MEASUREMENT_ID,
        GOOGLE_ADS_ID,
        ADDITIONAL_GOOGLE_ADS_ID,
      ])
    );
    expect(
      commands.filter(command => command[0] === 'config')
    ).toEqual([
      [
        'config',
        GA4_MEASUREMENT_ID,
        { send_page_view: false, anonymize_ip: true },
      ],
      ['config', GOOGLE_ADS_ID, { send_page_view: false }],
      ['config', ADDITIONAL_GOOGLE_ADS_ID, { send_page_view: false }],
    ]);
    const pageViews = commands.filter(
      command => command[0] === 'event' && command[1] === 'page_view'
    );
    expect(pageViews).toHaveLength(1);
    expect(pageViews[0][2].page_location).toContain('utm_source=newsletter');
    expect(pageViews[0][2].page_path).toBe('/?utm_source=newsletter');
    expect(appendedSources()).toEqual([]);
    expect(idleJobs).toHaveLength(0);
  });

  it('keeps the library off a busy homepage until the idle timeout, then loads it once', () => {
    scheduleSharedGoogleTag();
    expect(appendedSources()).toEqual([]);

    jest.advanceTimersByTime(HOME_MIN_DELAY_MS);
    expect(idleJobs).toEqual([{ cb: expect.any(Function), timeout: HOME_IDLE_TIMEOUT_MS }]);
    expect(appendedSources()).toEqual([]);

    idleJobs[0].cb();
    expect(appendedSources()).toEqual([
      `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`,
      `https://www.googletagmanager.com/gtag/js?id=${ADDITIONAL_GOOGLE_ADS_ID}`,
    ]);

    idleJobs[0].cb();
    expect(appendedSources()).toHaveLength(2);
  });

  it('starts the homepage download on the first interaction', () => {
    scheduleSharedGoogleTag();
    window.dispatchEvent(new Event('pointerdown'));

    expect(appendedSources()).toEqual([
      `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`,
      `https://www.googletagmanager.com/gtag/js?id=${ADDITIONAL_GOOGLE_ADS_ID}`,
    ]);
    expect(appendedSources().join('')).not.toContain(GOOGLE_ADS_ID);

    jest.advanceTimersByTime(HOME_MIN_DELAY_MS);
    idleJobs[0]?.cb();
    expect(appendedSources()).toHaveLength(2);
  });

  it('uses setTimeout when the browser has no requestIdleCallback', () => {
    delete analyticsWindow().requestIdleCallback;
    scheduleSharedGoogleTag();

    jest.advanceTimersByTime(HOME_MIN_DELAY_MS);
    expect(appendedSources()).toEqual([]);

    jest.advanceTimersByTime(HOME_IDLE_TIMEOUT_MS);
    expect(appendedSources()).toEqual([
      `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`,
      `https://www.googletagmanager.com/gtag/js?id=${ADDITIONAL_GOOGLE_ADS_ID}`,
    ]);
  });

  it('schedules other routes on idle without the homepage delay', () => {
    window.history.pushState({}, '', '/contact?utm_campaign=spring');
    scheduleSharedGoogleTag();

    expect(idleJobs).toEqual([
      { cb: expect.any(Function), timeout: ROUTE_IDLE_TIMEOUT_MS },
    ]);
    expect(appendedSources()).toEqual([]);

    idleJobs[0].cb();
    const pageView = queuedCommands().find(
      command => command[0] === 'event' && command[1] === 'page_view'
    );
    expect(pageView?.[2].page_path).toBe('/contact?utm_campaign=spring');
    expect(appendedSources()).toEqual([
      `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`,
      `https://www.googletagmanager.com/gtag/js?id=${ADDITIONAL_GOOGLE_ADS_ID}`,
    ]);
  });

  it('still loads every live installation when the fallback passes the primary IDs', () => {
    scheduleSharedGoogleTag({
      ga4Id: GA4_MEASUREMENT_ID,
      adsId: GOOGLE_ADS_ID,
      anonymizeIp: true,
    });
    window.dispatchEvent(new Event('pointerdown'));

    expect(appendedSources()).toEqual([
      `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`,
      `https://www.googletagmanager.com/gtag/js?id=${ADDITIONAL_GOOGLE_ADS_ID}`,
    ]);
    expect(
      queuedCommands().filter(command => command[0] === 'config').map(command => command[1])
    ).toEqual([GA4_MEASUREMENT_ID, GOOGLE_ADS_ID, ADDITIONAL_GOOGLE_ADS_ID]);
  });

  it('applies a saved consent choice before the landing page view', () => {
    (window.localStorage.getItem as jest.Mock).mockReturnValue(
      JSON.stringify({ analytics: true, ads: false, marketing: true })
    );

    scheduleSharedGoogleTag();

    const commands = queuedCommands();
    const updateAt = commands.findIndex(
      command => command[0] === 'consent' && command[1] === 'update'
    );
    const pageAt = commands.findIndex(
      command => command[0] === 'event' && command[1] === 'page_view'
    );
    expect(commands[0][1]).toBe('default');
    expect(commands[0][2].analytics_storage).toBe('granted');
    expect(commands[updateAt][2]).toMatchObject({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    });
    expect(updateAt).toBeGreaterThan(0);
    expect(updateAt).toBeLessThan(pageAt);
    (window.localStorage.getItem as jest.Mock).mockReset();
  });

  it('records where a visit came from without the referrer query', () => {
    expect(
      collectAcquisition('', 'https://chat.openai.com/c/1?q=secret+name', 'montessoriskyeview.com')
    ).toEqual({
      referrer_host: 'chat.openai.com',
      page_referrer: 'https://chat.openai.com/',
      ai_source: 'chatgpt',
    });
    expect(
      collectAcquisition(
        '?utm_source=newsletter&utm_medium=email',
        'https://perplexity.ai/search?q=skye+canyon',
        'www.montessoriskyeview.com'
      )
    ).toEqual({
      utm_source: 'newsletter',
      utm_medium: 'email',
      referrer_host: 'perplexity.ai',
      page_referrer: 'https://perplexity.ai/',
      ai_source: 'perplexity',
    });
    expect(
      collectAcquisition('?utm_source=parent%40example.com', 'https://google.com/search?q=coop', 'montessoriskyeview.com')
    ).toEqual({
      referrer_host: 'google.com',
      page_referrer: 'https://google.com/',
    });
    expect(
      collectAcquisition('', 'https://montessoriskyeview.com/tour', 'www.montessoriskyeview.com')
    ).toEqual({});
    expect(
      collectAcquisition('?utm_source=openai', '', 'montessoriskyeview.com').ai_source
    ).toBe('chatgpt');
  });

  it('does not queue a second landing view when initialization runs again', () => {
    scheduleSharedGoogleTag();
    scheduleSharedGoogleTag();
    const pageViews = queuedCommands().filter(
      command => command[0] === 'event' && command[1] === 'page_view'
    );
    expect(pageViews).toHaveLength(1);
  });
});
