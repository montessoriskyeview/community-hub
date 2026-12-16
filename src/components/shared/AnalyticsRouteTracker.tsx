import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

import { trackPageView } from '../../utils/performance';
import type { IPageViewParams } from '../../utils/googleTag';

interface IAnalyticsRouteWindow extends Window {
  __msvLandingPageViewQueued?: boolean;
  __msvLandingPageView?: IPageViewParams;
}

/**
 * One page view per history entry.
 * The production bootstrap already queued the landing view, including
 * the URL the visitor actually opened, so this skips that first hit
 * and only patches its title once React knows the route title.
 */
export const AnalyticsRouteTracker: React.FC = () => {
  const location = useLocation();
  const isFirstView = useRef(true);

  useEffect(() => {
    const analyticsWindow = window as IAnalyticsRouteWindow;
    if (isFirstView.current) {
      isFirstView.current = false;
      if (analyticsWindow.__msvLandingPageView) {
        analyticsWindow.__msvLandingPageView.page_title = document.title;
        return;
      }
      if (analyticsWindow.__msvLandingPageViewQueued) {
        return;
      }
    }

    const pageLocation = `${window.location.origin}${location.pathname}${location.search}`;
    trackPageView(document.title, pageLocation);
  }, [location.pathname, location.search]);

  return null;
};

export default AnalyticsRouteTracker;
