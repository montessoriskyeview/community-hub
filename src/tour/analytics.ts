import {
  ANALYTICS_EVENTS,
  type IFormFieldParams,
  type ITourSubmitParams,
  type TourAnalyticsFieldName,
} from '../lib/tracking/schema';
import { TOUR_ROUTE } from './copy';
import { TourFormValues, TourSubmission } from './types';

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

/** Catalog names for tour fields. Values themselves are never sent. */
export const TOUR_ANALYTICS_FIELDS: Record<
  keyof TourFormValues,
  TourAnalyticsFieldName
> = {
  parentName: 'parent_name',
  phone: 'phone',
  email: 'email',
  childCount: 'child_count',
  childAges: 'child_ages',
  programInterest: 'program_interest',
  preferredTimes: 'preferred_times',
  heardAbout: 'heard_about',
  message: 'message',
};

export const tourFieldParams = (
  field: keyof TourFormValues,
  value: string
): IFormFieldParams => ({
  form_name: 'tour',
  field_name: TOUR_ANALYTICS_FIELDS[field],
  filled: value.trim().length > 0,
});

export const isTourFormField = (
  value: string | null | undefined
): value is keyof TourFormValues =>
  Boolean(value && value in TOUR_ANALYTICS_FIELDS);
