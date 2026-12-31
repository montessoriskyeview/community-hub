import React from 'react';
import { matchPath } from 'react-router-dom';
import { ErrorPage } from '../views/ErrorView';
import { Home } from '../views/Home';
import TourPage from '../views/Tour/TourPage';
import { IRouteComponent, lazyRoute } from './lazyRoute';

interface IAppPage {
  path: string;
  Component: React.ComponentType | IRouteComponent;
}

export const BLOG_ARTICLE_PATTERN = '/blog/:slug';

/**
 * The component for each path. Titles, descriptions, and sitemap entries for
 * the same paths are in src/config/siteRoutes.ts.
 *
 * Home and Tour are part of the first script. Other pages stay in their own
 * chunks. The chunk name is written twice because webpack reads it from the
 * comment, and the pre-renderer reads it from the argument.
 */
export const APP_PAGES: readonly IAppPage[] = [
  { path: '/', Component: Home },
  { path: '/tour', Component: TourPage },
  {
    path: '/parent-involvement',
    Component: lazyRoute('parent-involvement', () =>
      import(/* webpackChunkName: "parent-involvement" */ '../views/ParentInvolvement').then(
        module => module.ParentInvolvement
      )
    ),
  },
  {
    path: '/location',
    Component: lazyRoute('location', () =>
      import(/* webpackChunkName: "location" */ '../views/Location').then(
        module => module.Location
      )
    ),
  },
  {
    path: '/schedule',
    Component: lazyRoute('schedule', () =>
      import(/* webpackChunkName: "schedule" */ '../views/Schedule').then(
        module => module.Schedule
      )
    ),
  },
  {
    path: '/schedule/full-time',
    Component: lazyRoute('schedule-full-time', () =>
      import(
        /* webpackChunkName: "schedule-full-time" */ '../views/Schedule/FullTimeLanding'
      ).then(module => module.FullTimeLanding)
    ),
  },
  {
    path: '/schedule/part-time',
    Component: lazyRoute('schedule-part-time', () =>
      import(
        /* webpackChunkName: "schedule-part-time" */ '../views/Schedule/PartTimeLanding'
      ).then(module => module.PartTimeLanding)
    ),
  },
  {
    path: '/donations',
    Component: lazyRoute('donations', () =>
      import(/* webpackChunkName: "donations" */ '../views/Donations').then(
        module => module.Donations
      )
    ),
  },
  {
    path: '/registration',
    Component: lazyRoute('registration', () =>
      import(/* webpackChunkName: "registration" */ '../views/Registration').then(
        module => module.Registration
      )
    ),
  },
  {
    path: '/enrollments',
    Component: lazyRoute('enrollments', () =>
      import(/* webpackChunkName: "enrollments" */ '../views/Enrollments').then(
        module => module.Enrollments
      )
    ),
  },
  {
    path: '/philosophy',
    Component: lazyRoute('philosophy', () =>
      import(/* webpackChunkName: "philosophy" */ '../views/Philosophy').then(
        module => module.Philosophy
      )
    ),
  },
  {
    path: '/contact',
    Component: lazyRoute('contact', () =>
      import(/* webpackChunkName: "contact" */ '../views/Contact').then(
        module => module.Contact
      )
    ),
  },
  {
    path: '/faq',
    Component: lazyRoute('faq', () =>
      import(/* webpackChunkName: "faq" */ '../views/FAQ').then(module => module.FaqView)
    ),
  },
  {
    path: '/accessibility',
    Component: lazyRoute('accessibility', () =>
      import(/* webpackChunkName: "accessibility" */ '../views/Accessibility').then(
        module => module.Accessibility
      )
    ),
  },
  {
    path: '/non-discrimination-policy',
    Component: lazyRoute('non-discrimination-policy', () =>
      import(
        /* webpackChunkName: "non-discrimination-policy" */ '../views/NonDiscriminationPolicy'
      ).then(module => module.NonDiscriminationPolicy)
    ),
  },
  {
    path: '/privacy',
    Component: lazyRoute('privacy', () =>
      import(/* webpackChunkName: "privacy" */ '../views/Privacy').then(
        module => module.Privacy
      )
    ),
  },
  {
    path: '/review',
    Component: lazyRoute('review', () =>
      import(/* webpackChunkName: "review" */ '../views/Review').then(
        module => module.Review
      )
    ),
  },
  {
    path: '/blog',
    Component: lazyRoute('blog', () =>
      import(/* webpackChunkName: "blog" */ '../components/blog/BlogPage').then(
        module => module.default
      )
    ),
  },
  {
    path: BLOG_ARTICLE_PATTERN,
    Component: lazyRoute('blog-article', () =>
      import(
        /* webpackChunkName: "blog-article" */ '../components/blog/BlogPostPage'
      ).then(module => module.default)
    ),
  },
  {
    path: '/parents',
    Component: lazyRoute('parents', () =>
      import(/* webpackChunkName: "parents" */ '../views/Parents').then(
        module => module.Parents
      )
    ),
  },
  {
    path: '/staff-resources',
    Component: lazyRoute('staff-resources', () =>
      import(/* webpackChunkName: "staff-resources" */ '../views/StaffResources').then(
        module => module.StaffResources
      )
    ),
  },
  {
    path: '/teachers',
    Component: lazyRoute('teachers', () =>
      import(/* webpackChunkName: "teachers" */ '../views/Teachers').then(
        module => module.Teachers
      )
    ),
  },
  {
    path: '/farm-animal-time',
    Component: lazyRoute('farm-animal-time', () =>
      import(/* webpackChunkName: "farm-animal-time" */ '../views/FarmAnimalTime').then(
        module => module.FarmAnimalTime
      )
    ),
  },
  {
    path: '/giveaway',
    Component: lazyRoute('giveaway', () =>
      import(/* webpackChunkName: "giveaway" */ '../views/Giveaway').then(
        module => module.Giveaway
      )
    ),
  },
  {
    path: '/family-business-partners',
    Component: lazyRoute('family-business-partners', () =>
      import(
        /* webpackChunkName: "family-business-partners" */ '../views/FamilyBusinessPartners'
      ).then(module => module.default)
    ),
  },
  {
    path: '/teach',
    Component: lazyRoute('teach', () =>
      import(/* webpackChunkName: "teach" */ '../views/Teach/TeachPage').then(
        module => module.TeachPage
      )
    ),
  },
  {
    path: '/teach/record',
    Component: lazyRoute('teach-record', () =>
      import(/* webpackChunkName: "teach-record" */ '../views/Teach/TeachRecord').then(
        module => module.TeachRecord
      )
    ),
  },
  {
    path: '/teach/review',
    Component: lazyRoute('teach-review', () =>
      import(/* webpackChunkName: "teach-review" */ '../views/Teach/TeachReview').then(
        module => module.TeachReview
      )
    ),
  },
  {
    path: '/teach/storage',
    Component: lazyRoute('teach-storage', () =>
      import(/* webpackChunkName: "teach-storage" */ '../views/Teach/TeachStorage').then(
        module => module.TeachStorage
      )
    ),
  },
  {
    path: '/chess',
    Component: lazyRoute('chess', () =>
      import(/* webpackChunkName: "chess" */ '../views/Chess/ChessPage').then(
        module => module.ChessPage
      )
    ),
  },
  {
    path: '/style-guide',
    Component: lazyRoute('style-guide', () =>
      import(/* webpackChunkName: "style-guide" */ '../views/StyleGuide/StyleGuidePage').then(
        module => module.StyleGuidePage
      )
    ),
  },
  { path: '*', Component: ErrorPage },
];

/** The page that answers a pathname. Unknown pathnames get the error page. */
export const findPage = (pathname: string): IAppPage =>
  APP_PAGES.find(page => page.path !== '*' && matchPath(page.path, pathname)) ??
  APP_PAGES[APP_PAGES.length - 1];

const asLazy = (page: IAppPage): IRouteComponent | null =>
  'preload' in page.Component ? page.Component : null;

/** Load the code for a pathname, so its first render does not suspend. */
export const preloadPage = async (pathname: string): Promise<void> => {
  await asLazy(findPage(pathname))?.preload();
};

/** Webpack chunk for a pathname, or null when it is in the first script. */
export const chunkNameFor = (pathname: string): string | null =>
  asLazy(findPage(pathname))?.chunkName ?? null;
