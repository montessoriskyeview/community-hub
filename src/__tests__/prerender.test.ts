import fs from 'fs';
import path from 'path';
import { normalizePathname, toCanonicalUrl } from '../components/shared/SEO';
import { PRIVATE_ROUTES, PUBLIC_ROUTES, SITEMAP_FILES } from '../config/siteRoutes';
import { APP_PAGES, BLOG_ARTICLE_PATTERN, chunkNameFor, findPage } from '../routes/pages';

const {
  buildPageHtml,
  buildSitemap,
  localFilesIn,
  outputFileFor,
  // The postbuild scripts are CommonJS.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
} = require('../../scripts/prerender-html.js');

const readProjectFile = (...segments: string[]) =>
  fs.readFileSync(path.join(process.cwd(), ...segments), 'utf8');

const SHELL = `<!DOCTYPE html>
<html lang="en">
<head>
  <link rel="preload" as="image" href="/images/home/IMG_6887-294.webp"/>
  <title>Default title</title>
  <meta name="description" content="Default description" data-rh="true"/>
  <meta property="og:site_name" content="Montessori Skye View"/>
</head>
<body>
  <noscript>You need to enable JavaScript to run this app.</noscript>
  <div id="root"></div>
</body>
</html>`;

const page = {
  path: '/schedule',
  key: '/schedule',
  head: '<title data-rh="true">Schedule</title><link data-rh="true" rel="canonical" href="https://montessoriskyeview.com/schedule"/>',
  styles: '<style data-emotion="css abc">.css-abc{color:red}</style>',
  body: '<main><h1>Schedule</h1><p>$& stays as written</p></main>',
  palette: '01',
  assets: ['static/css/schedule.css', 'static/js/schedule.js'],
};

describe('canonical URLs', () => {
  it('joins route paths without a double slash', () => {
    expect(toCanonicalUrl('/')).toBe('https://montessoriskyeview.com/');
    expect(toCanonicalUrl('/tour')).toBe('https://montessoriskyeview.com/tour');
    expect(toCanonicalUrl('chess')).toBe('https://montessoriskyeview.com/chess');
    expect(toCanonicalUrl('https://montessoriskyeview.com/tour')).toBe(
      'https://montessoriskyeview.com/tour'
    );
    expect(toCanonicalUrl('/schedule/')).toBe('https://montessoriskyeview.com/schedule');
    expect(normalizePathname('/schedule/')).toBe('/schedule');
  });
});

describe('page HTML', () => {
  it('fills the shell with the rendered page and replaces the default head tags', () => {
    const html = buildPageHtml(SHELL, page);

    expect(html).toContain('<title data-rh="true">Schedule</title>');
    expect(html).toContain('<div id="root" data-prerendered="/schedule" data-palette="01"><main>');
    expect(html).toContain('$& stays as written');
    expect(html).toContain('data-emotion="css abc"');
    expect(html).toContain('<link href="/static/css/schedule.css" rel="stylesheet">');
    expect(html).toContain('<link rel="preload" as="script" href="/static/js/schedule.js">');
    expect(html).toContain('og:site_name');
    expect(html).not.toContain('Default title');
    expect(html).not.toContain('Default description');
    expect(html).not.toContain('<noscript>');
    expect(html).not.toContain('IMG_6887-294.webp');
  });

  it('keeps the photo preload on the homepage', () => {
    expect(buildPageHtml(SHELL, { ...page, path: '/', key: '/' })).toContain('IMG_6887-294.webp');
  });

  it('leaves the root empty for a page rendered in the browser', () => {
    const html = buildPageHtml(SHELL, { ...page, path: '/chess', body: '', styles: '' });
    expect(html).toContain('<div id="root"></div>');
    expect(html).toContain('<noscript>');
    expect(html).not.toContain('data-prerendered');
  });

  it('stops when the template no longer has the text it replaces', () => {
    expect(() => buildPageHtml(SHELL.replace('<div id="root"></div>', ''), page)).toThrow(/#root/);
  });

  it('lists the files on this site that a page needs', () => {
    const html =
      '<img src="/logo.webp"><a href="/tour">Tour</a><a href="https://example.com/a.pdf">A</a>' +
      '<meta content="https://montessoriskyeview.com/og-image.webp">';
    expect(localFilesIn(html, 'https://montessoriskyeview.com')).toEqual([
      '/logo.webp',
      '/og-image.webp',
    ]);
  });
});

describe('sitemap', () => {
  it('writes an escaped entry for each URL', () => {
    const xml = buildSitemap('https://montessoriskyeview.com', [
      { path: '/a&b', lastModified: '2026-12-30', changeFrequency: 'weekly', priority: 1 },
    ]);
    expect(xml).toContain('<loc>https://montessoriskyeview.com/a&amp;b</loc>');
    expect(xml).toContain('<lastmod>2026-12-30</lastmod>');
    expect(xml).toContain('<priority>1.0</priority>');
  });

  it('is announced in robots.txt, which lets crawlers read noindex on private pages', () => {
    const robots = readProjectFile('public', 'robots.txt');
    expect(robots).toContain('Sitemap: https://montessoriskyeview.com/sitemap.xml');
    expect(robots).toContain('User-agent: *');
    expect(robots).not.toMatch(/User-agent: \*\n(?:Allow: .*\n)*Disallow:/);
  });

  it('lists files that exist', () => {
    SITEMAP_FILES.forEach(file => {
      expect(fs.existsSync(path.join(process.cwd(), 'public', file.path))).toBe(true);
    });
  });
});

describe('route lists', () => {
  const routes = [...PUBLIC_ROUTES, ...PRIVATE_ROUTES];

  it('has metadata for every page the router can show', () => {
    const routed = APP_PAGES.map(({ path: routePath }) => routePath).filter(
      routePath => routePath !== '*' && routePath !== BLOG_ARTICLE_PATTERN
    );
    expect(routes.map(route => route.path).sort()).toEqual([...routed].sort());
  });

  it('has a unique title and description for every page', () => {
    expect(new Set(routes.map(route => route.seo.title)).size).toBe(routes.length);
    expect(new Set(routes.map(route => route.seo.description)).size).toBe(routes.length);
    routes.forEach(route => expect(toCanonicalUrl(route.seo.url)).toBe(toCanonicalUrl(route.path)));
  });

  it('has a Netlify rewrite to the HTML file of every page', () => {
    const netlify = readProjectFile('netlify.toml');
    routes
      .filter(route => route.path !== '/')
      .forEach(route => {
        const to = `to = "/${outputFileFor(route.path)}"`;
        expect(netlify).toMatch(new RegExp(`from = "${route.path}"\\s+${to}`));
        expect(netlify).toMatch(new RegExp(`from = "${route.path}/"\\s+${to}`));
      });
  });

  it('names each chunk the same way for webpack and the pre-renderer', () => {
    const source = readProjectFile('src', 'routes', 'pages.tsx');
    const inComments = Array.from(source.matchAll(/webpackChunkName: "([^"]+)"/g)).map(match => match[1]);
    const inCalls = Array.from(source.matchAll(/lazyRoute\('([^']+)'/g)).map(match => match[1]);
    expect(inCalls).toEqual(inComments);
    expect(new Set(inCalls).size).toBe(inCalls.length);
  });

  it('finds the page behind a pathname', () => {
    expect(findPage('/blog/any-article').path).toBe(BLOG_ARTICLE_PATTERN);
    expect(findPage('/not-a-page').path).toBe('*');
    expect(chunkNameFor('/schedule')).toBe('schedule');
    expect(chunkNameFor('/')).toBeNull();
  });
});
