import {
  ANALYTICS_EVENTS,
  type TeachFormName,
} from '../lib/tracking/schema';
import { trackTypedEvent } from '../utils/analytics';

/** Google Analytics event for a teach form submit. No address or coordinates. */
export const TEACH_FORM_EVENT = ANALYTICS_EVENTS.teachFormSubmit;

export const trackTeachFormSubmit = (form: TeachFormName): void => {
  trackTypedEvent(TEACH_FORM_EVENT, { form_name: form });
};
