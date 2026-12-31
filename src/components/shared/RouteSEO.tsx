import React from 'react';
import { useLocation } from 'react-router-dom';
import { findPrivateRoute, findPublicRoute, ISiteRoute } from '../../config/siteRoutes';
import { ROUTE_SEO_CONFIGS } from '../../i18n/seo/routes';
import {
  generateBreadcrumbStructuredData,
  generateOrganizationStructuredData,
  generateWebSiteStructuredData,
} from '../../utils/seo';
import JsonLd from './JsonLd';
import { normalizePathname, SEO } from './SEO';

/** The page's public ancestors, starting at Home. /schedule/full-time is under /schedule. */
const breadcrumbTrail = (route: ISiteRoute): ISiteRoute[] => {
  const segments = route.path.split('/').filter(Boolean);
  const paths = ['/', ...segments.map((_, index) => `/${segments.slice(0, index + 1).join('/')}`)];
  return paths
    .map(findPublicRoute)
    .filter((item): item is ISiteRoute => item !== undefined);
};

/** Head tags and shared structured data for the current route. */
export const RouteSEO: React.FC = () => {
  const path = normalizePathname(useLocation().pathname);

  // BlogPostPage has the article, so it sets the article's tags. Two sets of
  // tags would leave this route's canonical and image size on the article.
  if (path.startsWith('/blog/')) {
    return <JsonLd data={generateOrganizationStructuredData()} />;
  }

  const route = findPublicRoute(path);
  if (!route) {
    const privateRoute = findPrivateRoute(path);
    return privateRoute ? (
      <SEO {...privateRoute.seo} author="Private" noindex />
    ) : (
      <SEO {...ROUTE_SEO_CONFIGS.notFound} url={path} noindex />
    );
  }

  return (
    <>
      <SEO {...route.seo} />
      <JsonLd data={generateOrganizationStructuredData()} />
      {path === '/' ? (
        <JsonLd data={generateWebSiteStructuredData()} />
      ) : (
        <JsonLd
          data={generateBreadcrumbStructuredData(
            breadcrumbTrail(route).map(({ label, path: itemPath }) => ({
              name: label,
              path: itemPath,
            }))
          )}
        />
      )}
    </>
  );
};
