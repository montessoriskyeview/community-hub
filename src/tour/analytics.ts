import { ANALYTICS_EVENTS, type ITourSubmitParams } from '../lib/tracking/schema';
import { TOUR_ROUTE } from './copy';
import { TourSubmission } from './types';

/**
 * Successful tour submit. Name and parameter shape come from the central
 * analytics catalog (src/lib/tracking/schema.ts). Parameters stay free of
 * street addresses and coordinates.
 */
export const TOUR_SUBMIT_EVENT = ANALYTICS_EVENTS.tourSubmit;

export const tourSubmitParams = (
  submission: Pick<TourSubmission, 'childCount' | 'programInterest'>
): ITourSubmitParams => ({
  source_page: TOUR_ROUTE,
  child_count: submission.childCount,
  program_interest: submission.programInterest || 'not_specified',
});
