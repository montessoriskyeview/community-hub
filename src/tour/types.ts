export const TOUR_CHILD_COUNTS = ['1', '2', '3', '4', '5', '6+'] as const;

export type TourChildCount = (typeof TOUR_CHILD_COUNTS)[number];

export const TOUR_PROGRAMS = [
  'Part-time',
  'Full-time',
  'Flexible',
  'Not sure',
] as const;

export type TourProgram = (typeof TOUR_PROGRAMS)[number];

export interface TourFormValues {
  parentName: string;
  phone: string;
  email: string;
  childCount: string;
  childAges: string;
  programInterest: string;
  preferredTimes: string;
  heardAbout: string;
  message: string;
}

/** Validated tour request. Unknown keys such as an address are dropped. */
export interface TourSubmission {
  parentName: string;
  phone: string;
  email: string;
  childCount: TourChildCount;
  childAges: string;
  programInterest: TourProgram | '';
  preferredTimes: string;
  heardAbout: string;
  message: string;
}

export interface TourFieldErrors {
  parentName?: string;
  phone?: string;
  email?: string;
  childCount?: string;
  childAges?: string;
  programInterest?: string;
  preferredTimes?: string;
  heardAbout?: string;
  message?: string;
}
