import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { isFormActionState, scrollToPageTop } from './formAction';

/**
 * Scrolls to the top after a form action navigation.
 * Back and forward restore the previous scroll position.
 */
export const FormActionScroll = () => {
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType === 'POP' || !isFormActionState(location.state)) {
      return;
    }
    scrollToPageTop();
  }, [location, navigationType]);

  return null;
};
