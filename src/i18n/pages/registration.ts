import {
  ageBands,
  ageDescription,
  kindergartenIsOwnProgram,
  middleSchoolThroughEighth,
  scheduleRows,
} from '../../config/publicCopy';

export const registrationPageContent = {
  heroTitle: 'Registration',
  heroDescription:
    'Book a tour to see the campus and meet Hannah. The enrollment form is a separate step.',
  googleSignInWarning:
    'The enrollment form opens in Google Forms and requires a Google sign-in.',
  ageLine: `Openings for ${ageDescription}. ${kindergartenIsOwnProgram} ${middleSchoolThroughEighth}`,
  ageBandsLabel: 'Age bands',
  ageBands: ageBands.join(', '),
  scheduleLabel: 'Schedules',
  schedules: scheduleRows.map(
    row => `${row.name}: ${row.schedule}. ${row.donation}.`
  ),
  enrollmentTitle: 'Montessori Skye View enrollment',
  registerHereLabel: 'Enrollment form',
  processTitle: 'How families join',
  processDescription:
    'Tell us about your family, then book a tour. Hannah replies and walks through the suggested donation and family contribution with you.',
  joinTitle: 'Ready to visit?',
  joinDescription: 'Families can join midyear. A tour is the next step.',
};
