import { TOUR_ROUTE } from './copy';
import { TourSubmission } from './types';

/**
 * Successful tour submit. Integrators can document this name.
 * Parameters stay free of street addresses and coordinates.
 */
export const TOUR_SUBMIT_EVENT = 'tour_submit';

export const tourSubmitParams = (
  submission: Pick<TourSubmission, 'childCount' | 'programInterest'>
): { source_page: string; child_count: string; program_interest: string } => ({
  source_page: TOUR_ROUTE,
  child_count: submission.childCount,
  program_interest: submission.programInterest || 'not_specified',
});
