import fs from 'fs';
import path from 'path';
import vm from 'vm';

import {
  HOME_IDLE_TIMEOUT_MS,
  HOME_MIN_DELAY_MS,
  ROUTE_IDLE_TIMEOUT_MS,
} from '../../utils/googleTag';

interface ISandboxOptions {
  hostname: string;
  pathname: string;
  search?: string;
  readyState?: string;
  idleCallback?: boolean;
  storedConsent?: {
    analytics?: boolean;
    ads?: boolean;
    marketing?: boolean;
  };
}

function productionScript(): string {
  const html = fs.readFileSync(
    path.join(process.cwd(), 'public', 'index.html'),
    'utf8'
  );
  const start = html.indexOf("// Check if we're in production");
  const end = html.indexOf('</script>', start);
  return html.slice(start, end);
}

function runBootstrap(options: ISandboxOptions) {
  const scripts: Array<{ src: string; async: boolean; id: string }> = [];
  const timeouts: Array<{ cb: () => void; ms: number }> = [];
  const idles: Array<{ cb: () => void; timeout: number }> = [];
  const listeners: Record<string, Array<() => void>> = {};
  const search = options.search || '';
  const href = `https://${options.hostname}${options.pathname}${search}`;

  const document = {
    title: 'Static title',
    readyState: options.readyState || 'loading',
    referrer: 'https://www.google.com/',
    getElementById: () => null,
    querySelector: () => null,
    createElement: () => {
      const element = {
        id: '',
        async: false,
        src: '',
        parentNode: null as null | { removeChild: (node: unknown) => void },
        setAttribute: () => undefined,
        onload: null as null | (() => void),
        onerror: null as null | (() => void),
      };
      return element;
    },
    head: {
      appendChild(element: { src: string; async: boolean; id: string; parentNode: unknown }) {
        element.parentNode = document.head;
        scripts.push(element);
        return element;
      },
      removeChild: () => undefined,
    },
  };

  const context: any = {
    console: { log() {}, error() {} },
    document,
    location: {
      hostname: options.hostname,
      pathname: options.pathname,
      search,
      href,
      origin: `https://${options.hostname}`,
    },
    setTimeout(cb: () => void, ms: number) {
      timeouts.push({ cb, ms });
      return timeouts.length;
    },
    addEventListener(type: string, cb: () => void) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(cb);
    },
  };
  context.window = context;
  context.localStorage = options.storedConsent
    ? {
        getItem: (key: string) =>
          key === 'consent_state' ? JSON.stringify(options.storedConsent) : null,
      }
    : { getItem: () => null };
  if (options.idleCallback !== false) {
    context.requestIdleCallback = (
      cb: () => void,
      opts: { timeout: number }
    ) => {
      idles.push({ cb, timeout: opts.timeout });
      return idles.length;
    };
  }

  vm.createContext(context);
  vm.runInContext(productionScript(), context);

  return {
    context,
    scripts,
    timeouts,
    idles,
    listeners,
    commands: (): any[][] =>
      ((context.dataLayer || []) as any[]).map(entry => Array.from(entry)),
  };
}

describe('production google tag bootstrap', () => {
  const html = fs.readFileSync(
    path.join(process.cwd(), 'public', 'index.html'),
    'utf8'
  );

  it('keeps the homepage delay constants aligned with the shared scheduler', () => {
    expect(html).toContain(`var HOME_MIN_DELAY_MS = ${HOME_MIN_DELAY_MS}`);
    expect(html).toContain(`var HOME_IDLE_TIMEOUT_MS = ${HOME_IDLE_TIMEOUT_MS}`);
    expect(html).toContain(`var ROUTE_IDLE_TIMEOUT_MS = ${ROUTE_IDLE_TIMEOUT_MS}`);
  });

  it('does not install a tag on localhost', () => {
    const bootstrap = runBootstrap({
      hostname: 'localhost',
      pathname: '/',
    });
    expect(bootstrap.scripts).toHaveLength(0);
    expect(bootstrap.context.__msvGoogleTagScheduled).toBeUndefined();
  });

  it('queues the landing view and holds the homepage library while the browser is busy', () => {
    const bootstrap = runBootstrap({
      hostname: 'montessoriskyeview.com',
      pathname: '/',
      search: '?utm_source=newsletter',
    });

    const commands = bootstrap.commands();
    expect(commands[0][0]).toBe('consent');
    expect(commands[0][2].analytics_storage).toBe('denied');
    expect(commands[0][2].ad_storage).toBe('denied');
    expect(commands.filter(command => command[0] === 'config').map(command => command[1])).toEqual([
      'G-0FTM2V6DK7',
      'AW-16665018583',
    ]);
    expect(
      commands.filter(command => command[0] === 'config').every(command => command[2].send_page_view === false)
    ).toBe(true);
    const pageViews = commands.filter(
      command => command[0] === 'event' && command[1] === 'page_view'
    );
    expect(pageViews).toHaveLength(1);
    expect(pageViews[0][2].page_location).toBe(
      'https://montessoriskyeview.com/?utm_source=newsletter'
    );
    expect(bootstrap.scripts).toHaveLength(0);

    bootstrap.listeners.load[0]();
    expect(bootstrap.timeouts.map(timeout => timeout.ms)).toEqual([HOME_MIN_DELAY_MS]);
    expect(bootstrap.scripts).toHaveLength(0);

    bootstrap.timeouts[0].cb();
    expect(bootstrap.idles).toEqual([
      { cb: expect.any(Function), timeout: HOME_IDLE_TIMEOUT_MS },
    ]);
    expect(bootstrap.scripts).toHaveLength(0);

    bootstrap.idles[0].cb();
    expect(bootstrap.scripts).toHaveLength(1);
    expect(bootstrap.scripts[0].src).toBe(
      'https://www.googletagmanager.com/gtag/js?id=G-0FTM2V6DK7'
    );
    expect(bootstrap.scripts[0].async).toBe(true);
  });

  it('applies saved consent before the queued landing page view', () => {
    const bootstrap = runBootstrap({
      hostname: 'montessoriskyeview.com',
      pathname: '/',
      storedConsent: { analytics: true, ads: true, marketing: false },
    });
    const commands = bootstrap.commands();
    const updateAt = commands.findIndex(
      command => command[0] === 'consent' && command[1] === 'update'
    );
    const pageAt = commands.findIndex(command => command[1] === 'page_view');
    expect(commands[updateAt][2]).toMatchObject({
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    expect(updateAt).toBeLessThan(pageAt);
  });

  it('loads the shared library when a homepage visitor interacts', () => {
    const bootstrap = runBootstrap({
      hostname: 'montessoriskyeview.com',
      pathname: '/',
    });

    bootstrap.listeners.pointerdown[0]();
    expect(bootstrap.scripts).toHaveLength(1);

    bootstrap.listeners.load[0]();
    bootstrap.timeouts[0].cb();
    bootstrap.idles[0].cb();
    expect(bootstrap.scripts).toHaveLength(1);
  });

  it('falls back to setTimeout when requestIdleCallback is missing', () => {
    const bootstrap = runBootstrap({
      hostname: 'montessoriskyeview.com',
      pathname: '/',
      idleCallback: false,
    });

    bootstrap.listeners.load[0]();
    bootstrap.timeouts[0].cb();
    expect(bootstrap.timeouts[1].ms).toBe(HOME_IDLE_TIMEOUT_MS);
    expect(bootstrap.scripts).toHaveLength(0);

    bootstrap.timeouts[1].cb();
    expect(bootstrap.scripts).toHaveLength(1);
  });

  it('schedules a non-home entry route without the homepage pause', () => {
    const bootstrap = runBootstrap({
      hostname: 'montessoriskyeview.com',
      pathname: '/contact',
      search: '?utm_campaign=spring',
      readyState: 'complete',
    });

    expect(bootstrap.idles).toEqual([
      { cb: expect.any(Function), timeout: ROUTE_IDLE_TIMEOUT_MS },
    ]);
    expect(bootstrap.timeouts).toHaveLength(0);
    expect(bootstrap.commands().find(command => command[1] === 'page_view')?.[2].page_path).toBe(
      '/contact?utm_campaign=spring'
    );

    bootstrap.idles[0].cb();
    expect(bootstrap.scripts[0].src).not.toContain('AW-16665018583');
  });
});
