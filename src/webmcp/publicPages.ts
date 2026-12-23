import { NAVIGATION_ITEMS } from '../i18n/site/navigation';

const EXTRA_PUBLIC_PATHS = [
  '/',
  '/schedule/full-time',
  '/schedule/part-time',
  '/donations',
  '/location',
  '/enrollments',
  '/farm-animal-time',
] as const;

/** Public routes an agent may open. Private and admin routes are absent. */
export const PUBLIC_PAGE_PATHS: readonly string[] = Array.from(
  new Set<string>([
    ...NAVIGATION_ITEMS.map(item => item.path),
    ...EXTRA_PUBLIC_PATHS,
  ])
);

const PRIVATE_PAGE_PATHS = [
  '/parents',
  '/staff-resources',
  '/teach/review',
  '/teach/storage',
  '/teach/record',
  '/style-guide',
] as const;

export const isPrivatePage = (pathname: string): boolean =>
  PRIVATE_PAGE_PATHS.some(
    path => pathname === path || pathname.startsWith(`${path}/`)
  );

export const isPublicPagePath = (value: string): boolean =>
  PUBLIC_PAGE_PATHS.includes(value);

export const livePath = (pathname: string, hash: string): string =>
  hash ? `${pathname}${hash}` : pathname;
