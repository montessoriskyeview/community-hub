import fs from 'fs';
import path from 'path';
import vm from 'vm';

import {
  HOME_IDLE_TIMEOUT_MS,
  HOME_MIN_DELAY_MS,
  ROUTE_IDLE_TIMEOUT_MS,
  collectAcquisition,
} from '../../utils/googleTag';

interface ISandboxOptions {
  hostname: string;
  pathname: string;
  search?: string;
  referrer?: string;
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
    referrer: options.referrer || '',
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

  it('does not install a tag on a Netlify preview host', () => {
    const bootstrap = runBootstrap({
      hostname: 'deploy-preview-1.netlify.app',
      pathname: '/',
    });
    expect(bootstrap.scripts).toHaveLength(0);
    expect(bootstrap.context.__msvGoogleTagScheduled).toBeUndefined();
    expect(bootstrap.context.dataLayer).toBeUndefined();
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
    expect(commands[0][2].analytics_storage).toBe('granted');
    expect(commands[0][2].ad_storage).toBe('denied');
    const configAt = commands.findIndex(command => command[0] === 'config');
    const pageAt = commands.findIndex(command => command[1] === 'page_view');
    expect(configAt).toBeGreaterThan(0);
    expect(pageAt).toBeGreaterThan(configAt);
    expect(commands.filter(command => command[0] === 'config').map(command => command[1])).toEqual([
      'G-PY0XJZNFX5',
      'AW-16665018583',
      'AW-17350740316',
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
    expect(bootstrap.scripts).toHaveLength(2);
    expect(bootstrap.scripts.map(script => script.src)).toEqual([
      'https://www.googletagmanager.com/gtag/js?id=G-PY0XJZNFX5',
      'https://www.googletagmanager.com/gtag/js?id=AW-17350740316',
    ]);
    expect(bootstrap.scripts.map(script => script.id)).toEqual([
      'msv-google-tag-G-PY0XJZNFX5',
      'msv-google-tag-AW-17350740316',
    ]);
    expect(bootstrap.scripts.every(script => script.async)).toBe(true);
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
    expect(bootstrap.scripts).toHaveLength(2);

    bootstrap.listeners.load[0]();
    bootstrap.timeouts[0].cb();
    bootstrap.idles[0].cb();
    expect(bootstrap.scripts).toHaveLength(2);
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
    expect(bootstrap.scripts).toHaveLength(2);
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
    expect(bootstrap.scripts.map(script => script.src)).toEqual([
      'https://www.googletagmanager.com/gtag/js?id=G-PY0XJZNFX5',
      'https://www.googletagmanager.com/gtag/js?id=AW-17350740316',
    ]);
    expect(bootstrap.scripts.some(script => script.src.includes('AW-16665018583'))).toBe(
      false
    );
  });

  it('labels an AI referrer and drops the prompt from the hit', () => {
    const referrer = 'https://www.chatgpt.com/c/abc?q=my+child+name';
    const bootstrap = runBootstrap({
      hostname: 'montessoriskyeview.com',
      pathname: '/',
      referrer,
    });

    const page = bootstrap.commands().find(command => command[1] === 'page_view')?.[2];
    expect(page).toMatchObject(
      collectAcquisition('', referrer, 'montessoriskyeview.com')
    );
    expect(page.ai_source).toBe('chatgpt');
    expect(JSON.stringify(page)).not.toContain('child');
    expect(JSON.stringify(page)).not.toContain('q=');
    expect(bootstrap.commands().find(command => command[0] === 'set')?.[1]).toEqual({
      campaign_source: 'chatgpt',
      campaign_medium: 'ai',
    });
  });

  it('keeps a tagged campaign when the referrer is also an AI site', () => {
    const search = '?utm_source=newsletter&utm_medium=email&utm_campaign=spring';
    const referrer = 'https://claude.ai/chat/family-tour';
    const bootstrap = runBootstrap({
      hostname: 'montessoriskyeview.com',
      pathname: '/tour',
      search,
      referrer,
      readyState: 'complete',
    });

    const page = bootstrap.commands().find(command => command[1] === 'page_view')?.[2];
    expect(page).toMatchObject(
      collectAcquisition(search, referrer, 'montessoriskyeview.com')
    );
    expect(page.ai_source).toBe('claude');
    expect(page.utm_source).toBe('newsletter');
    expect(JSON.stringify(page)).not.toContain('family-tour');
    expect(bootstrap.commands().some(command => command[0] === 'set')).toBe(false);
  });

  it('treats a known utm_source as an AI visit when no referrer is sent', () => {
    const search = '?utm_source=Perplexity';
    const bootstrap = runBootstrap({
      hostname: 'montessoriskyeview.com',
      pathname: '/',
      search,
    });

    const page = bootstrap.commands().find(command => command[1] === 'page_view')?.[2];
    expect(page.utm_source).toBe('Perplexity');
    expect(page.ai_source).toBe('perplexity');
    expect(page.referrer_host).toBeUndefined();
    expect(bootstrap.commands().some(command => command[0] === 'set')).toBe(false);
  });
});
