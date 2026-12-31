import { ENROLLMENT_CONVERSION_LABEL } from '../../lib/tracking/config';

// Enrollment Configuration
// Update this file to change enrollment periods, links, and tracking

export interface EnrollmentPeriod {
  id: string;
  title: string;
  href: string;
  isActive: boolean;
  conversionId?: string; // Optional: different conversion tracking for different periods
  availableInEnrollment?: boolean;
}

export type EnrollmentSlot = EnrollmentPeriod | null;

// The Google Form is hosted outside this repository, so its published title
// and choices cannot be edited here. Public pages call it the Montessori Skye
// View enrollment form and list the age bands and schedules from publicCopy.
// Do not repeat an older form title or an older schedule block on the site.
const slot1: EnrollmentSlot = null;

const slot2: EnrollmentSlot = {
  id: 'fall-2026',
  title: 'Montessori Skye View enrollment',
  href: 'https://docs.google.com/forms/d/e/1FAIpQLSfz0zCi_IRXouepiK9PAX8CzCqHXcbxzq6nmYY4VyfePsVBnw/viewform',
  isActive: true,
  availableInEnrollment: true,
};

// const slot3: EnrollmentSlot = null;
// const slot4: EnrollmentSlot = null;

export const ENROLLMENT_SLOTS: EnrollmentSlot[] = [  
  slot1,
  slot2,
];

export const ENROLLMENT_PERIODS: EnrollmentPeriod[] = ENROLLMENT_SLOTS.filter(
  (slot): slot is EnrollmentPeriod => slot !== null
);

// Default conversion tracking ID
export const DEFAULT_CONVERSION_ID = ENROLLMENT_CONVERSION_LABEL;

const FALLBACK_ENROLLMENT_PERIOD: EnrollmentPeriod = {
  id: 'enrollment-fallback',
  title: 'Enrollment opportunities',
  href: '/enrollments',
  isActive: false,
  availableInEnrollment: false,
};

// Helper function to get active enrollment periods
export const getActiveEnrollmentPeriods = () => {
  return ENROLLMENT_PERIODS.filter(period => period.isActive);
};

export const getNextActiveEnrollmentPeriod = () => {
  return getActiveEnrollmentPeriods()[0] || ENROLLMENT_PERIODS[0] || FALLBACK_ENROLLMENT_PERIOD;
};

// Helper function to get a specific enrollment period by ID
export const getEnrollmentPeriod = (id: string) => {
  return ENROLLMENT_PERIODS.find(period => period.id === id);
};
