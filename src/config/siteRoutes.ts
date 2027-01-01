import { ROUTE_SEO_CONFIGS, RouteSEOConfig } from '../i18n/seo/routes';

interface ISitemapInfo {
  /** Date the page's content last changed. Crawlers ignore dates that are always "today". */
  lastModified: string;
  changeFrequency: 'weekly' | 'monthly' | 'yearly';
  priority: number;
}

export interface ISiteRoute {
  path: string;
  /** Short name used in breadcrumb structured data. */
  label: string;
  seo: RouteSEOConfig;
  sitemap?: ISitemapInfo;
}

/**
 * Every public page, and the one list behind route metadata, build-time
 * pre-rendering, and sitemap.xml.
 *
 * To add a public page: add its text to src/i18n/seo/routes.ts, an entry here,
 * its component to src/routes/pages.tsx, a rewrite in netlify.toml, and
 * RelatedPages on the new view. Link to the new path from RelatedPages on a
 * page visitors already reach, unless the header or footer already links to it.
 * Tests fail when one of those is missing.
 */
export const PUBLIC_ROUTES: readonly ISiteRoute[] = [
  {
    path: '/',
    label: 'Home',
    seo: ROUTE_SEO_CONFIGS.home,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'weekly', priority: 1.0 },
  },
  {
    path: '/tour',
    label: 'Book a Tour',
    seo: ROUTE_SEO_CONFIGS.tour,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'monthly', priority: 0.8 },
  },
  {
    path: '/schedule',
    label: 'Schedule & Contribution',
    seo: ROUTE_SEO_CONFIGS.schedule,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'weekly', priority: 0.9 },
  },
  {
    path: '/schedule/full-time',
    label: 'Full-time',
    seo: ROUTE_SEO_CONFIGS.fullTimeLanding,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'monthly', priority: 0.8 },
  },
  {
    path: '/schedule/part-time',
    label: 'Part-time',
    seo: ROUTE_SEO_CONFIGS.partTimeLanding,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'monthly', priority: 0.8 },
  },
  {
    path: '/registration',
    label: 'Registration',
    seo: ROUTE_SEO_CONFIGS.registration,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'weekly', priority: 0.9 },
  },
  {
    path: '/enrollments',
    label: 'Enrollment',
    seo: ROUTE_SEO_CONFIGS.enrollments,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'monthly', priority: 0.8 },
  },
  {
    path: '/teach',
    label: 'Teach With Us',
    seo: ROUTE_SEO_CONFIGS.teach,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'weekly', priority: 0.8 },
  },
  {
    path: '/teach/record',
    label: 'Contribution hours',
    seo: ROUTE_SEO_CONFIGS.teachRecord,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'monthly', priority: 0.5 },
  },
  {
    path: '/donations',
    label: 'Family contribution',
    seo: ROUTE_SEO_CONFIGS.donations,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'monthly', priority: 0.8 },
  },
  {
    path: '/faq',
    label: 'FAQ',
    seo: ROUTE_SEO_CONFIGS.faq,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'monthly', priority: 0.8 },
  },
  {
    path: '/location',
    label: 'Location',
    seo: ROUTE_SEO_CONFIGS.location,
    sitemap: { lastModified: '2026-12-15', changeFrequency: 'monthly', priority: 0.8 },
  },
  {
    path: '/philosophy',
    label: 'Philosophy',
    seo: ROUTE_SEO_CONFIGS.philosophy,
    sitemap: { lastModified: '2026-12-15', changeFrequency: 'monthly', priority: 0.7 },
  },
  {
    path: '/teachers',
    label: 'Teachers',
    seo: ROUTE_SEO_CONFIGS.teachers,
    sitemap: { lastModified: '2026-12-15', changeFrequency: 'monthly', priority: 0.7 },
  },
  {
    path: '/parent-involvement',
    label: 'Parent Involvement',
    seo: ROUTE_SEO_CONFIGS.parentInvolvement,
    sitemap: { lastModified: '2025-07-23', changeFrequency: 'monthly', priority: 0.7 },
  },
  {
    path: '/contact',
    label: 'Contact',
    seo: ROUTE_SEO_CONFIGS.contact,
    sitemap: { lastModified: '2026-12-15', changeFrequency: 'monthly', priority: 0.7 },
  },
  {
    path: '/blog',
    label: 'Blog',
    seo: ROUTE_SEO_CONFIGS.blog,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'weekly', priority: 0.7 },
  },
  {
    path: '/parents',
    label: 'Parent Resources',
    seo: ROUTE_SEO_CONFIGS.parents,
    sitemap: { lastModified: '2026-12-30', changeFrequency: 'monthly', priority: 0.7 },
  },
  {
    path: '/family-business-partners',
    label: 'Family Business Partners',
    seo: ROUTE_SEO_CONFIGS.familyBusinessPartners,
    sitemap: { lastModified: '2026-08-18', changeFrequency: 'monthly', priority: 0.8 },
  },
  {
    path: '/farm-animal-time',
    label: 'Farm Animal Time',
    seo: ROUTE_SEO_CONFIGS.farmAnimalTime,
    sitemap: { lastModified: '2025-07-23', changeFrequency: 'monthly', priority: 0.6 },
  },
  {
    path: '/giveaway',
    label: 'Community Giveaway',
    seo: ROUTE_SEO_CONFIGS.giveaway,
    sitemap: { lastModified: '2025-07-23', changeFrequency: 'monthly', priority: 0.6 },
  },
  {
    path: '/review',
    label: 'Share Your Experience',
    seo: ROUTE_SEO_CONFIGS.review,
    sitemap: { lastModified: '2025-07-23', changeFrequency: 'monthly', priority: 0.6 },
  },
  {
    path: '/accessibility',
    label: 'Accessibility',
    seo: ROUTE_SEO_CONFIGS.accessibility,
    sitemap: { lastModified: '2025-07-23', changeFrequency: 'monthly', priority: 0.6 },
  },
  {
    path: '/non-discrimination-policy',
    label: 'Non-Discrimination Policy',
    seo: ROUTE_SEO_CONFIGS.nonDiscriminationPolicy,
    sitemap: { lastModified: '2025-07-23', changeFrequency: 'yearly', priority: 0.5 },
  },
  {
    path: '/privacy',
    label: 'Privacy',
    seo: ROUTE_SEO_CONFIGS.privacy,
    sitemap: { lastModified: '2026-12-15', changeFrequency: 'yearly', priority: 0.4 },
  },
];

/** Served with noindex, left out of the sitemap, and never pre-rendered. */
export const PRIVATE_ROUTES: readonly ISiteRoute[] = [
  { path: '/staff-resources', label: 'Staff Resources', seo: ROUTE_SEO_CONFIGS.staffResources },
  { path: '/teach/review', label: 'Review teaching requests', seo: ROUTE_SEO_CONFIGS.teachReview },
  { path: '/teach/storage', label: 'Signup storage', seo: ROUTE_SEO_CONFIGS.teachStorage },
  { path: '/chess', label: 'Openings practice', seo: ROUTE_SEO_CONFIGS.chess },
  { path: '/style-guide', label: 'Style guide', seo: ROUTE_SEO_CONFIGS.styleGuide },
];

/** Public files that belong in the sitemap but are not pages. */
export const SITEMAP_FILES: ReadonlyArray<{ path: string; sitemap: ISitemapInfo }> = [
  {
    path: '/handbook.pdf',
    sitemap: { lastModified: '2025-07-23', changeFrequency: 'monthly', priority: 0.6 },
  },
];

export const findPublicRoute = (path: string): ISiteRoute | undefined =>
  PUBLIC_ROUTES.find(route => route.path === path);

export const findPrivateRoute = (path: string): ISiteRoute | undefined =>
  PRIVATE_ROUTES.find(route => route.path === path);
