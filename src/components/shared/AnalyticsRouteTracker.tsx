import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

import { trackPageView } from '../../utils/performance';
import { patchQueuedLandingPage, type IPageViewParams } from '../../utils/googleTag';
import { PAGE_ROUTES } from '../../utils/navigation';

interface IAnalyticsRouteWindow extends Window {
  __msvLandingPageViewQueued?: boolean;
  __msvLandingPageView?: IPageViewParams;
  __msvGoogleTagReady?: boolean;
}

/** `/?p=contact` becomes `/contact`, keeping any other query. */
export function replacedQueryPath(pathname: string, search: string): string | null {
  if (pathname !== '/') {
    return null;
  }
  const params = new URLSearchParams(search);
  const page = params.get('p');
  if (!page || !PAGE_ROUTES[page]) {
    return null;
  }
  params.delete('p');
  const rest = params.toString();
  return rest ? `${PAGE_ROUTES[page]}?${rest}` : PAGE_ROUTES[page];
}

/**
 * One page view per history entry.
 * The production bootstrap already queued the landing view, including
 * the URL the visitor actually opened, so this skips that first hit
 * and only patches its title once React knows the route title.
 * A `?p=` rewrite updates that queued hit instead of sending a second one.
 */
export const AnalyticsRouteTracker: React.FC = () => {
  const location = useLocation();
  const isFirstView = useRef(true);
  const pendingQueryRedirect = useRef(false);
  /** React 18 runs effects twice in development. The same route must not send twice. */
  const handledRoute = useRef<string | null>(null);

  useEffect(() => {
    const routePath = `${location.pathname}${location.search}`;
    if (handledRoute.current === routePath) {
      return;
    }
    handledRoute.current = routePath;

    const analyticsWindow = window as IAnalyticsRouteWindow;
    const replacement = replacedQueryPath(location.pathname, location.search);

    if (isFirstView.current) {
      isFirstView.current = false;
      if (replacement) {
        pendingQueryRedirect.current = true;
        patchQueuedLandingPage({
          page_title: document.title,
          page_path: replacement,
          page_location: `${window.location.origin}${replacement}`,
        });
        return;
      }
      if (analyticsWindow.__msvLandingPageView) {
        patchQueuedLandingPage({ page_title: document.title }, routePath);
        return;
      }
      if (analyticsWindow.__msvLandingPageViewQueued) {
        return;
      }
    }

    if (pendingQueryRedirect.current) {
      pendingQueryRedirect.current = false;
      const stillQueued = patchQueuedLandingPage(
        { page_title: document.title },
        routePath
      );
      if (stillQueued || (analyticsWindow.__msvLandingPageView && !analyticsWindow.__msvGoogleTagReady)) {
        return;
      }
    }

    const pageLocation = `${window.location.origin}${location.pathname}${location.search}`;
    trackPageView(document.title, pageLocation);
  }, [location.pathname, location.search]);

  return null;
};

export default AnalyticsRouteTracker;
