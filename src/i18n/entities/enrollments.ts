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

// The Google Form itself is not editable from this repository.
// Its published title is still "Skye View Homeschool Pod Enrollment Application"
// and one choice is still "Part-time (M-TR, 11:30-3:30)".
// Those strings are not repeated on the site. The title below is the public name.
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
export const DEFAULT_CONVERSION_ID = 'AW-16665018583/vFD0CPHVzcgZENeBwIo-';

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
