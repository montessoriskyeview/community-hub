import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { scrollToHash, scrollToPageTop } from './formAction';

/**
 * Opens each new page at the top. Hash targets, including Programs, scroll
 * to that section once it is on the page. Back and forward keep the
 * browser's restored position.
 */
export const FormActionScroll = () => {
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType === 'POP') {
      return undefined;
    }

    const hash = location.hash;
    if (!hash) {
      scrollToPageTop();
      return undefined;
    }

    if (scrollToHash(hash)) {
      return undefined;
    }

    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (scrollToHash(hash)) {
        window.clearInterval(timer);
        return;
      }
      if (attempts >= 40) {
        window.clearInterval(timer);
        scrollToPageTop();
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [location.hash, location.key, location.pathname, navigationType]);

  return null;
};
