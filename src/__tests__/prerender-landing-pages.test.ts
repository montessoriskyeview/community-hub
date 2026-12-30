import { ROUTE_SEO_CONFIGS } from '../i18n/seo/routes';
import { homeSeoDescription, homeSeoTitle } from '../config/publicCopy';
import { toCanonicalUrl } from '../components/shared/SEO';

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
