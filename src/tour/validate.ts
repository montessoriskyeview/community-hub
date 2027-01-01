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
  parentName: 'Add your name so we know who to call.',
  phone: 'Add a phone number with an area code so we can reach you.',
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

const cleanTourForm = (input: unknown): TourFormValues => {
  const record = isRecord(input) ? input : {};
  return {
    parentName: cleanText(record.parentName, false),
    phone: cleanText(record.phone, false),
    email: cleanText(record.email, false).toLowerCase(),
    childCount: cleanText(record.childCount, false),
    childAges: cleanText(record.childAges, false),
    programInterest: cleanText(record.programInterest, false),
    preferredTimes: cleanText(record.preferredTimes, false),
    heardAbout: cleanText(record.heardAbout, false),
    message: cleanText(record.message, true),
  };
};

/** One field, using the same rules as a full submit. */
export const validateTourField = (
  field: keyof TourFormValues,
  values: TourFormValues
): string | undefined => {
  const cleaned = cleanTourForm(values);
  switch (field) {
    case 'parentName':
      if (!cleaned.parentName) {
        return tourFieldMessages.parentName;
      }
      return cleaned.parentName.length > LIMITS.parentName
        ? tourFieldMessages.tooLong
        : undefined;
    case 'phone':
      return phoneDigits(cleaned.phone) < 10 ||
        phoneDigits(cleaned.phone) > 15 ||
        cleaned.phone.length > LIMITS.phone
        ? tourFieldMessages.phone
        : undefined;
    case 'email':
      if (!cleaned.email) {
        return tourFieldMessages.emailMissing;
      }
      return isTourEmail(cleaned.email) ? undefined : tourFieldMessages.emailInvalid;
    case 'childCount':
      return isChildCount(cleaned.childCount) ? undefined : tourFieldMessages.childCount;
    case 'childAges':
      return cleaned.childAges.length > LIMITS.childAges
        ? tourFieldMessages.tooLong
        : undefined;
    case 'programInterest':
      return cleaned.programInterest && !isProgram(cleaned.programInterest)
        ? tourFieldMessages.programInterest
        : undefined;
    case 'preferredTimes':
      return cleaned.preferredTimes.length > LIMITS.preferredTimes
        ? tourFieldMessages.tooLong
        : undefined;
    case 'heardAbout':
      return cleaned.heardAbout.length > LIMITS.heardAbout
        ? tourFieldMessages.tooLong
        : undefined;
    case 'message':
      return cleaned.message.length > LIMITS.message
        ? tourFieldMessages.tooLong
        : undefined;
    default:
      return undefined;
  }
};

export type TourParseResult =
  | { ok: true; value: TourSubmission }
  | { ok: false; fields: TourFieldErrors };

/**
 * Accepts only the tour fields. Address, map, and coordinate keys are ignored.
 */
export const parseTourSubmission = (input: unknown): TourParseResult => {
  const values = cleanTourForm(input);
  const fields: TourFieldErrors = {};
  (Object.keys(values) as Array<keyof TourFormValues>).forEach(field => {
    const message = validateTourField(field, values);
    if (message) {
      fields[field] = message;
    }
  });

  if (!isChildCount(values.childCount) || Object.keys(fields).length > 0) {
    return { ok: false, fields };
  }

  return {
    ok: true,
    value: {
      parentName: values.parentName,
      phone: values.phone,
      email: values.email,
      childCount: values.childCount,
      childAges: values.childAges,
      programInterest: isProgram(values.programInterest) ? values.programInterest : '',
      preferredTimes: values.preferredTimes,
      heardAbout: values.heardAbout,
      message: values.message,
    },
  };
};
