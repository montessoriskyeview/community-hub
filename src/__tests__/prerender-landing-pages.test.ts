import fs from 'fs';
import path from 'path';
import { ROUTE_SEO_CONFIGS } from '../i18n/seo/routes';
import { homeSeoDescription, homeSeoTitle } from '../config/publicCopy';
import { normalizePathname, toCanonicalUrl } from '../components/shared/SEO';

// The postbuild script is CommonJS and cannot import TypeScript.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const landingPages = require('../../scripts/landing-pages.js');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { applyLandingPage } = require('../../scripts/prerender-landing-pages.js');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { extractBlogPosts } = require('../../scripts/extract-blog-posts.js');

const SHELL = `<!DOCTYPE html>
<html lang="en">
<head>
  <link rel="preload" as="image" type="image/webp" fetchpriority="high" href="/images/home/IMG_6887-294.webp"/>
  <title>${homeSeoTitle}</title>
  <meta name="title" content="${homeSeoTitle}" />
  <meta name="description" content="${homeSeoDescription}" />
  <meta name="keywords" content="old keywords" />
  <meta property="og:title" content="${homeSeoTitle}" />
  <meta property="og:description" content="${homeSeoDescription}" />
  <meta property="og:url" content="https://montessoriskyeview.com/" />
  <meta property="twitter:title" content="${homeSeoTitle}" />
  <meta property="twitter:description" content="${homeSeoDescription}" />
  <meta property="twitter:url" content="https://montessoriskyeview.com/" />
</head>
<body>
  <noscript>You need to enable JavaScript to run this app.</noscript>
  <div id="root"></div>
  <!-- template comment -->
</body>
</html>`;

describe('canonical URLs', () => {
  it('joins route paths without a double slash', () => {
    expect(toCanonicalUrl('/')).toBe('https://montessoriskyeview.com/');
    expect(toCanonicalUrl('/tour')).toBe('https://montessoriskyeview.com/tour');
    expect(toCanonicalUrl('chess')).toBe('https://montessoriskyeview.com/chess');
    expect(toCanonicalUrl('https://montessoriskyeview.com/tour')).toBe(
      'https://montessoriskyeview.com/tour'
    );
    expect(toCanonicalUrl('/schedule/')).toBe(
      'https://montessoriskyeview.com/schedule'
    );
    expect(normalizePathname('/schedule/')).toBe('/schedule');
  });
});

describe('landing page prerender', () => {
  it('keeps homepage, tour, schedule, and registration titles aligned with route SEO', () => {
    const home = landingPages.LANDING_PAGES.find((page: { path: string }) => page.path === '/');
    const tour = landingPages.LANDING_PAGES.find((page: { path: string }) => page.path === '/tour');
    const schedule = landingPages.LANDING_PAGES.find((page: { path: string }) => page.path === '/schedule');
    const registration = landingPages.LANDING_PAGES.find(
      (page: { path: string }) => page.path === '/registration'
    );
    const fullTime = landingPages.LANDING_PAGES.find(
      (page: { path: string }) => page.path === '/schedule/full-time'
    );
    const partTime = landingPages.LANDING_PAGES.find(
      (page: { path: string }) => page.path === '/schedule/part-time'
    );

    expect(home.title).toBe(ROUTE_SEO_CONFIGS.home.title);
    expect(home.description).toBe(ROUTE_SEO_CONFIGS.home.description);
    expect(tour.title).toBe(ROUTE_SEO_CONFIGS.tour.title);
    expect(tour.description).toBe(ROUTE_SEO_CONFIGS.tour.description);
    expect(schedule.title).toBe(ROUTE_SEO_CONFIGS.schedule.title);
    expect(schedule.description).toBe(ROUTE_SEO_CONFIGS.schedule.description);
    expect(registration.title).toBe(ROUTE_SEO_CONFIGS.registration.title);
    expect(registration.description).toBe(ROUTE_SEO_CONFIGS.registration.description);
    expect(fullTime.title).toBe(ROUTE_SEO_CONFIGS.fullTimeLanding.title);
    expect(partTime.title).toBe(ROUTE_SEO_CONFIGS.partTimeLanding.title);
  });

  it('writes homepage copy into the empty shell', () => {
    const home = landingPages.LANDING_PAGES.find((page: { path: string }) => page.path === '/');
    const html = applyLandingPage(SHELL, home);

    expect(html).toContain('<h1>Montessori homeschool cooperative in Las Vegas</h1>');
    expect(html).toContain('data-prerendered="home"');
    expect(html).toContain('rel="canonical" href="https://montessoriskyeview.com/"');
    expect(html).toContain('rel="preload"');
    expect(html).not.toContain('You need to enable JavaScript to run this app.');
    expect(html).not.toContain('<div id="root"></div>');
  });

  it('writes tour copy and tour metadata into a separate document', () => {
    const tour = landingPages.LANDING_PAGES.find((page: { path: string }) => page.path === '/tour');
    const html = applyLandingPage(SHELL, tour);

    expect(html).toContain('<title>Book a Tour | Montessori Skye View</title>');
    expect(html).toContain(ROUTE_SEO_CONFIGS.tour.description);
    expect(html).toContain('<h1>Book a tour</h1>');
    expect(html).toContain('data-prerendered="tour"');
    expect(html).toContain('rel="canonical" href="https://montessoriskyeview.com/tour"');
    expect(html).toContain('Send tour request');
    expect(html).not.toContain('rel="preload"');
    expect(html).not.toContain('You need to enable JavaScript to run this app.');
  });

  it('writes schedule and registration copy into crawlable documents', () => {
    const schedule = landingPages.LANDING_PAGES.find(
      (page: { path: string }) => page.path === '/schedule'
    );
    const registration = landingPages.LANDING_PAGES.find(
      (page: { path: string }) => page.path === '/registration'
    );
    const scheduleHtml = applyLandingPage(SHELL, schedule);
    const registrationHtml = applyLandingPage(SHELL, registration);

    expect(scheduleHtml).toContain('<h1>Schedule &amp; Contribution</h1>');
    expect(scheduleHtml).toContain('data-prerendered="schedule"');
    expect(scheduleHtml).toContain('rel="canonical" href="https://montessoriskyeview.com/schedule"');
    expect(scheduleHtml).toContain('$750 per child/month');
    expect(scheduleHtml).toContain('href="/registration"');
    expect(registrationHtml).toContain('<h1>Registration</h1>');
    expect(registrationHtml).toContain('data-prerendered="registration"');
    expect(registrationHtml).toContain(
      'rel="canonical" href="https://montessoriskyeview.com/registration"'
    );
    expect(registrationHtml).toContain(landingPages.ENROLLMENT_FORM);
    expect(registrationHtml).toContain('href="/privacy"');
    expect(registrationHtml).toContain('Enrollment form');
  });

  it('writes teachers, FAQ, and teach copy into crawlable documents', () => {
    const teachers = landingPages.LANDING_PAGES.find(
      (page: { path: string }) => page.path === '/teachers'
    );
    const faq = landingPages.LANDING_PAGES.find((page: { path: string }) => page.path === '/faq');
    const teach = landingPages.LANDING_PAGES.find((page: { path: string }) => page.path === '/teach');
    const teachersHtml = applyLandingPage(SHELL, teachers);
    const faqHtml = applyLandingPage(SHELL, faq);
    const teachHtml = applyLandingPage(SHELL, teach);

    expect(teachers.title).toBe(ROUTE_SEO_CONFIGS.teachers.title);
    expect(teachersHtml).toContain('<h1>Meet our teachers</h1>');
    expect(teachersHtml).toContain('data-prerendered="teachers"');
    expect(teachersHtml).toContain('rel="canonical" href="https://montessoriskyeview.com/teachers"');
    expect(teachersHtml).toContain('Mrs. Hannah');
    expect(teachersHtml).toContain('Ms. Kimi');
    expect(teachersHtml).toContain('Ms. Verna');
    expect(teachersHtml).toContain('Born and raised in Palm Springs');
    expect(teachersHtml).toContain('First aid training');
    expect(teachersHtml).toContain('/images/teachers/hannah.webp');
    expect(teachersHtml).not.toContain('Mrs. Ally');
    expect(faq.title).toBe(ROUTE_SEO_CONFIGS.faq.title);
    expect(faqHtml).toContain('<h1>Frequently asked questions</h1>');
    expect(faqHtml).toContain('data-prerendered="faq"');
    expect(faqHtml).toContain('rel="canonical" href="https://montessoriskyeview.com/faq"');
    expect(faqHtml).toContain('Who is this for?');
    expect(faqHtml).toContain('Are contributions tax-deductible?');
    expect(teachHtml).toContain('<title>Teach with the co-op | Montessori Skye View Community Hub</title>');
    expect(teachHtml).toContain('<h1>Teach with us, mama — bring your kids.</h1>');
    expect(teachHtml).toContain('data-prerendered="teach"');
    expect(teachHtml).toContain('rel="canonical" href="https://montessoriskyeview.com/teach"');
    expect(teachHtml).toContain('Tell us you are interested');
    expect(teachHtml).toContain('Send request');
    expect(teachHtml).toContain('Already screened?');
    expect(teachHtml).toContain('href="/teach/record"');
    expect(teachHtml).toContain('name="experience"');
  });

  it('rewrites priority crawl pages to HTML files without a pretty-URL redirect', () => {
    const netlify = fs.readFileSync(path.join(process.cwd(), 'netlify.toml'), 'utf8');

    [
      ['/teachers', '/teachers.html'],
      ['/schedule', '/schedule.html'],
      ['/registration', '/registration.html'],
      ['/faq', '/faq.html'],
      ['/teach', '/teach.html'],
    ].forEach(([from, to]) => {
      expect(netlify).toContain(`from = "${from}"`);
      expect(netlify).toContain(`to = "${to}"`);
    });
  });

  it('gives remaining sitemap pages unique crawlable HTML', () => {
    const location = landingPages.LANDING_PAGES.find(
      (page: { path: string }) => page.path === '/location'
    );
    const teachers = landingPages.LANDING_PAGES.find(
      (page: { path: string }) => page.path === '/teachers'
    );
    const html = applyLandingPage(SHELL, location);

    expect(location.output).toBe('location.html');
    expect(teachers.title).toBe(ROUTE_SEO_CONFIGS.teachers.title);
    expect(html).toContain('<h1>Montessori school in Skye Canyon</h1>');
    expect(html).toContain(
      'rel="canonical" href="https://montessoriskyeview.com/location"'
    );
    expect(html).toContain('name="robots" content="index, follow"');
  });

  it('marks private practice pages noindex in the first HTML response', () => {
    const chess = landingPages.LANDING_PAGES.find(
      (page: { path: string }) => page.path === '/chess'
    );
    const html = applyLandingPage(SHELL, chess);

    expect(chess.robots).toBe('noindex, nofollow');
    expect(html).toContain('name="robots" content="noindex, nofollow"');
    expect(html).toContain('<h1>Openings practice</h1>');
  });

  it('writes a noindex 404 document for unknown URLs', () => {
    const html = applyLandingPage(SHELL, landingPages.NOT_FOUND_PAGE);

    expect(html).toContain('<title>Page Not Found | Montessori Skye View</title>');
    expect(html).toContain('name="robots" content="noindex, nofollow"');
    expect(html).toContain('<h1>Page Not Found</h1>');
  });

  it('keeps private paths crawlable for Googlebot so noindex can be read', () => {
    const robots = fs.readFileSync(
      path.join(process.cwd(), 'public', 'robots.txt'),
      'utf8'
    );

    expect(robots).toContain('Sitemap: https://montessoriskyeview.com/sitemap.xml');
    expect(robots).toContain('User-agent: AdsBot-Google');
    expect(robots).toContain('User-agent: *');
    expect(robots).not.toMatch(/User-agent: \*\nAllow: \/\nDisallow: \/chess/);
    expect(robots).toContain('Allow: /static/');
  });

  it('extracts blog articles that point crawlers at the schedule page', () => {
    const posts = extractBlogPosts();
    const scheduleRefs = posts.filter((post: { content: string }) =>
      post.content.includes('href="/schedule"')
    );

    expect(posts.length).toBeGreaterThanOrEqual(40);
    expect(scheduleRefs.length).toBeGreaterThanOrEqual(20);
    expect(posts[0].content).toContain('<p>');
  });
});
