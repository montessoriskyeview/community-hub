import {
  TOUR_CHILD_COUNTS,
  TOUR_PROGRAMS,
  TourChildCount,
  TourFieldErrors,
  TourFormValues,
  TourProgram,
  TourSubmission,
} from './types';

export const tourFieldMessages = {
  parentName: 'Add your name so Hannah knows who to call.',
  phone: 'Add a phone number with an area code so Hannah can reach you.',
  emailMissing: 'Add an email address so we can confirm your tour.',
  emailInvalid: 'That email address does not look complete.',
  childCount: 'Choose how many children you want to enroll (1 through 6+).',
  programInterest: 'Choose Part-time, Full-time, Drop-in, or Not sure.',
  tooLong: 'Please shorten that answer.',
} as const;

const LIMITS = {
  parentName: 120,
  phone: 40,
  email: 254,
  childAges: 200,
  preferredTimes: 200,
  heardAbout: 200,
  message: 2000,
} as const;

export const emptyTourForm = (): TourFormValues => ({
  parentName: '',
  phone: '',
  email: '',
  childCount: '',
  childAges: '',
  programInterest: '',
  preferredTimes: '',
  heardAbout: '',
  message: '',
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Character class built at runtime so the source has no control escapes. */
const controlPattern = (ranges: ReadonlyArray<readonly [number, number]>): RegExp => {
  const source = ranges
    .map(([start, end]) => {
      const from = String.fromCharCode(start);
      return start === end ? from : `${from}-${String.fromCharCode(end)}`;
    })
    .join('');
  return new RegExp(`[${source}]`, 'g');
};

/** C0 controls and DEL. Single-line fields turn these into spaces. */
const singleLineControls = controlPattern([
  [0x00, 0x1f],
  [0x7f, 0x7f],
]);

/** Same set, except tab, line feed, and carriage return stay in messages. */
const messageControls = controlPattern([
  [0x00, 0x08],
  [0x0b, 0x0c],
  [0x0e, 0x1f],
  [0x7f, 0x7f],
]);

const cleanText = (value: unknown, keepNewlines: boolean): string => {
  if (typeof value !== 'string') {
    return '';
  }
  const withoutControls = keepNewlines
    ? value.replace(messageControls, '')
    : value.replace(singleLineControls, ' ');
  if (!keepNewlines) {
    return withoutControls.replace(/\s+/g, ' ').trim();
  }
  return withoutControls
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

const isChildCount = (value: string): value is TourChildCount =>
  (TOUR_CHILD_COUNTS as readonly string[]).includes(value);

const isProgram = (value: string): value is TourProgram =>
  (TOUR_PROGRAMS as readonly string[]).includes(value);

/** At least a mailbox and a dotted domain, with no header breaks. */
export const isTourEmail = (value: string): boolean =>
  value.length <= LIMITS.email &&
  /^[^\s<>"\r\n]+@[^\s<>"\r\n]+\.[^\s<>"\r\n]+$/.test(value);

const phoneDigits = (value: string): number => value.replace(/\D/g, '').length;

export type TourParseResult =
  | { ok: true; value: TourSubmission }
  | { ok: false; fields: TourFieldErrors };

/**
 * Accepts only the tour fields. Address, map, and coordinate keys are ignored.
 */
export const parseTourSubmission = (input: unknown): TourParseResult => {
  const record = isRecord(input) ? input : {};
  const parentName = cleanText(record.parentName, false);
  const phone = cleanText(record.phone, false);
  const email = cleanText(record.email, false).toLowerCase();
  const childCount = cleanText(record.childCount, false);
  const childAges = cleanText(record.childAges, false);
  const programInterest = cleanText(record.programInterest, false);
  const preferredTimes = cleanText(record.preferredTimes, false);
  const heardAbout = cleanText(record.heardAbout, false);
  const message = cleanText(record.message, true);
  const fields: TourFieldErrors = {};

  if (!parentName) {
    fields.parentName = tourFieldMessages.parentName;
  } else if (parentName.length > LIMITS.parentName) {
    fields.parentName = tourFieldMessages.tooLong;
  }

  if (phoneDigits(phone) < 10 || phoneDigits(phone) > 15 || phone.length > LIMITS.phone) {
    fields.phone = tourFieldMessages.phone;
  }

  if (!email) {
    fields.email = tourFieldMessages.emailMissing;
  } else if (!isTourEmail(email)) {
    fields.email = tourFieldMessages.emailInvalid;
  }

  if (!isChildCount(childCount)) {
    fields.childCount = tourFieldMessages.childCount;
  }

  if (childAges.length > LIMITS.childAges) {
    fields.childAges = tourFieldMessages.tooLong;
  }
  if (programInterest && !isProgram(programInterest)) {
    fields.programInterest = tourFieldMessages.programInterest;
  }
  if (preferredTimes.length > LIMITS.preferredTimes) {
    fields.preferredTimes = tourFieldMessages.tooLong;
  }
  if (heardAbout.length > LIMITS.heardAbout) {
    fields.heardAbout = tourFieldMessages.tooLong;
  }
  if (message.length > LIMITS.message) {
    fields.message = tourFieldMessages.tooLong;
  }

  if (!isChildCount(childCount) || Object.keys(fields).length > 0) {
    return { ok: false, fields };
  }

  return {
    ok: true,
    value: {
      parentName,
      phone,
      email,
      childCount,
      childAges,
      programInterest: isProgram(programInterest) ? programInterest : '',
      preferredTimes,
      heardAbout,
      message,
    },
  };
};
