import { trackEvent } from '../utils/analytics';

/** Google Analytics event for a teach form submit. No address or coordinates. */
export const TEACH_FORM_EVENT = 'teach_form_submit';

export const trackTeachFormSubmit = (form: 'screening' | 'hours'): void => {
  trackEvent(TEACH_FORM_EVENT, { form_name: form });
};
