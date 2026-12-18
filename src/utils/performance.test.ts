import {
  trackEvent as trackAnalyticsEvent,
  trackPageView as trackAnalyticsPageView,
  trackWebVitals,
  updateConsent as updateAnalyticsConsent,
} from './analytics';
import { isAnalyticsHost, scheduleSharedGoogleTag } from './googleTag';
import {
  ConsentManager,
  GoogleAnalyticsLoader,
  LazyLoader,
  PerformanceMonitor,
  PerformanceOptimizer,
  ResourcePreloader,
  trackEvent,
} from './performance';

jest.mock('./analytics', () => ({
  trackEvent: jest.fn(),
  trackPageView: jest.fn(),
  updateConsent: jest.fn(),
  trackWebVitals: jest.fn(),
}));

jest.mock('./googleTag', () => {
  const actual = jest.requireActual('./googleTag');
  return {
    ...actual,
    isAnalyticsHost: jest.fn(() => false),
    scheduleSharedGoogleTag: jest.fn(),
  };
});

interface IFakePerformanceObserver {
  callback: PerformanceObserverCallback;
  observe: jest.Mock;
  disconnect: jest.Mock;
}

interface IFakeIntersectionObserver {
  callback: IntersectionObserverCallback;
  options?: IntersectionObserverInit;
  observe: jest.Mock;
  unobserve: jest.Mock;
  disconnect: jest.Mock;
}

const loaderConfig = {
  measurementId: 'AW-TEST',
  analyticsMeasurementId: 'G-TEST',
  anonymizeIp: true,
};

const lazyConfig = {
  lazyLoad: true,
  delayMs: 1000,
  intersectionThreshold: 0.1,
  maxRetries: 3,
};

let performanceObservers: IFakePerformanceObserver[] = [];
let intersectionObservers: IFakeIntersectionObserver[] = [];
const originalPerformanceObserver = window.PerformanceObserver;
const originalIntersectionObserver = global.IntersectionObserver;

function installPerformanceObserver() {
  performanceObservers = [];
  window.PerformanceObserver = jest
    .fn()
    .mockImplementation((callback: PerformanceObserverCallback) => {
      const observer: IFakePerformanceObserver = {
        callback,
        observe: jest.fn(),
        disconnect: jest.fn(),
      };
      performanceObservers.push(observer);
      return observer;
    }) as unknown as typeof PerformanceObserver;
}

function installIntersectionObserver() {
  intersectionObservers = [];
  global.IntersectionObserver = jest
    .fn()
    .mockImplementation(
      (callback: IntersectionObserverCallback, options?: IntersectionObserverInit) => {
        const observer: IFakeIntersectionObserver = {
          callback,
          options,
          observe: jest.fn(),
          unobserve: jest.fn(),
          disconnect: jest.fn(),
        };
        intersectionObservers.push(observer);
        return observer;
      }
    ) as unknown as typeof IntersectionObserver;
}

/** Script and stylesheet preloaders assign handlers before appending. */
function finishWhenAppended() {
  return jest.spyOn(document.head, 'appendChild').mockImplementation(node => {
    queueMicrotask(() => {
      (node as HTMLElement).onload?.(new Event('load'));
    });
    return node;
  });
}

describe('performance utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    installPerformanceObserver();
    installIntersectionObserver();
  });

  afterEach(() => {
    window.PerformanceObserver = originalPerformanceObserver;
    global.IntersectionObserver = originalIntersectionObserver;
    jest.restoreAllMocks();
  });

  it('records web vitals and sends them when the page hides', () => {
    const monitor = new PerformanceMonitor();
    const [lcp, fid, cls] = performanceObservers;

    lcp.callback(
      {
        getEntries: () => [{ startTime: 2400 } as PerformanceEntry],
      } as unknown as PerformanceObserverEntryList,
      lcp as unknown as PerformanceObserver
    );
    expect(monitor.getMetrics()).toMatchObject({ lcp: 2400 });
    expect(trackWebVitals).not.toHaveBeenCalled();

    jest.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(trackWebVitals).toHaveBeenCalledWith('LCP', 2400);

    fid.callback(
      {
        getEntries: () =>
          [{ startTime: 150, processingStart: 180 } as unknown as PerformanceEntry],
      } as unknown as PerformanceObserverEntryList,
      fid as unknown as PerformanceObserver
    );
    expect(monitor.getMetrics().fid).toBe(30);
    expect(trackWebVitals).toHaveBeenCalledWith('FID', 30);

    cls.callback(
      {
        getEntries: () =>
          [
            { hadRecentInput: false, value: 0.25 },
            { hadRecentInput: false, value: 0.25 },
          ] as unknown as PerformanceEntry[],
      } as unknown as PerformanceObserverEntryList,
      cls as unknown as PerformanceObserver
    );
    expect(monitor.getMetrics().cls).toBe(0.5);

    window.dispatchEvent(new Event('pagehide'));
    expect(trackWebVitals).toHaveBeenCalledWith('CLS', 0.5);
    expect(trackWebVitals).toHaveBeenCalledTimes(3);

    monitor.disconnect();
    expect(lcp.disconnect).toHaveBeenCalled();
    expect(fid.disconnect).toHaveBeenCalled();
    expect(cls.disconnect).toHaveBeenCalled();
  });

  it('restores a saved consent choice and applies an update', () => {
    const saved = JSON.stringify({
      analytics: false,
      ads: true,
      decided: true,
    });
    (localStorage.getItem as jest.Mock).mockReturnValueOnce(saved);

    const manager = new ConsentManager();
    expect(manager.getConsent()).toEqual({
      analytics: false,
      ads: true,
      marketing: false,
      decided: true,
    });

    manager.updateConsent({ analytics: true, marketing: true, decided: true });
    expect(manager.getConsent()).toEqual({
      analytics: true,
      ads: true,
      marketing: true,
      decided: true,
    });
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'consent_state',
      JSON.stringify({
        analytics: true,
        ads: true,
        marketing: true,
        decided: true,
      })
    );
    expect(updateAnalyticsConsent).toHaveBeenCalledWith('update', {
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    });
  });

  it('forwards loader events and loads the shared tag in production', async () => {
    const loader = new GoogleAnalyticsLoader(loaderConfig);
    loader.trackEvent('tour_request', { location: 'home' });
    loader.trackPageView('Visit', '/tour');
    expect(trackAnalyticsEvent).toHaveBeenCalledWith('tour_request', {
      location: 'home',
    });
    expect(trackAnalyticsPageView).toHaveBeenCalledWith('Visit', '/tour');

    const env = process.env as { NODE_ENV?: string };
    const previousEnv = env.NODE_ENV;
    env.NODE_ENV = 'production';
    (isAnalyticsHost as jest.Mock).mockReturnValue(true);
    try {
      await loader.load();
      await loader.load();
      expect(scheduleSharedGoogleTag).toHaveBeenCalledTimes(1);
      expect(scheduleSharedGoogleTag).toHaveBeenCalledWith({
        ga4Id: 'G-TEST',
        adsId: 'AW-TEST',
        anonymizeIp: true,
      });
    } finally {
      env.NODE_ENV = previousEnv;
      (isAnalyticsHost as jest.Mock).mockReturnValue(false);
    }
  });

  it('runs a lazy callback on intersection, and immediately when lazy loading is off', () => {
    const immediate = jest.fn();
    new LazyLoader({ ...lazyConfig, lazyLoad: false }).observeElement(
      document.createElement('div'),
      immediate
    );
    expect(immediate).toHaveBeenCalledTimes(1);
    expect(intersectionObservers).toHaveLength(0);

    const element = document.createElement('div');
    const onVisible = jest.fn();
    const loader = new LazyLoader(lazyConfig);
    loader.observeElement(element, onVisible);

    const observer = intersectionObservers[0];
    expect(observer.options).toMatchObject({
      threshold: 0.1,
      rootMargin: '50px',
    });
    expect(observer.observe).toHaveBeenCalledWith(element);

    observer.callback(
      [
        {
          isIntersecting: true,
          target: element,
        } as unknown as IntersectionObserverEntry,
      ],
      observer as unknown as IntersectionObserver
    );
    expect(onVisible).toHaveBeenCalledTimes(1);
    expect(observer.unobserve).toHaveBeenCalledWith(element);

    const parked = document.createElement('section');
    loader.observeElement(parked, jest.fn());
    loader.disconnect();
    expect(intersectionObservers[1].disconnect).toHaveBeenCalled();

    const later = document.createElement('article');
    loader.observeElement(later, jest.fn());
    loader.unobserveElement(later);
    expect(intersectionObservers[2].unobserve).toHaveBeenCalledWith(later);
  });

  it('preloads an image, a script, and a stylesheet once', async () => {
    const OriginalImage = window.Image;
    let imagesCreated = 0;
    window.Image = class FakeImage {
      onload: ((event: Event) => void) | null = null;
      onerror: ((event: Event) => void) | null = null;

      constructor() {
        imagesCreated += 1;
      }

      set src(_src: string) {
        this.onload?.(new Event('load'));
      }
    } as unknown as typeof Image;

    const append = finishWhenAppended();
    try {
      const preloader = new ResourcePreloader();
      await preloader.preloadImage('/logo_192.webp');
      await preloader.preloadImage('/logo_192.webp');
      expect(imagesCreated).toBe(1);

      await preloader.preloadScript('/visit.js');
      await preloader.preloadStylesheet('/visit.css');
      await preloader.preloadScript('/visit.js');
      await preloader.preloadStylesheet('/visit.css');
      expect(append).toHaveBeenCalledTimes(2);
    } finally {
      window.Image = OriginalImage;
    }
  });

  it('exposes optimizer helpers and cleans up observers', () => {
    const optimizer = new PerformanceOptimizer();

    expect(optimizer.getMonitor()).toBeInstanceOf(PerformanceMonitor);
    expect(optimizer.getConsentManager()).toBeInstanceOf(ConsentManager);
    expect(optimizer.getAnalyticsLoader()).toBeInstanceOf(GoogleAnalyticsLoader);
    expect(optimizer.getLazyLoader()).toBeInstanceOf(LazyLoader);
    expect(optimizer.getResourcePreloader()).toBeInstanceOf(ResourcePreloader);

    trackEvent('newsletter_signup');
    expect(trackAnalyticsEvent).toHaveBeenCalledWith(
      'newsletter_signup',
      undefined
    );

    optimizer.cleanup();
    performanceObservers.forEach(observer => {
      expect(observer.disconnect).toHaveBeenCalled();
    });
  });
});
