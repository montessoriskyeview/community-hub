import { email as hannahEmail, organizationName, phone } from '../config/publicCopy';
import {
  DEFAULT_DIRECTOR_EMAIL,
  oneLine,
  PlainEmailConfig,
} from '../teach/plain-email';
import {
  TOUR_CONFIRMATION_SENTENCE,
  TOUR_CONSENT,
  TOUR_ROUTE,
} from './copy';
import { TourSubmission } from './types';

/**
 * Teach sends one director note to readPlainEmailConfig().to
 * (TEACH_DIRECTOR_EMAIL, otherwise DEFAULT_DIRECTOR_EMAIL).
 * No separate address for Gavin appears in this repo.
 * Leave this null until a real address is known. Do not guess.
 */
export const GAVIN_TOUR_EMAIL: string | null = null;

const emailOk = (value: string): boolean =>
  /^[^\s<>"\r\n]+@[^\s<>"\r\n]+\.[^\s<>"\r\n]+$/.test(value);

const addRecipient = (recipients: string[], value: string | null | undefined) => {
  const next = (value ?? '').trim();
  if (!emailOk(next)) {
    return;
  }
  if (recipients.some(item => item.toLowerCase() === next.toLowerCase())) {
    return;
  }
  recipients.push(next);
};

/** Hannah always. Then the teach director inbox if it is a different address. Gavin only when set. */
export const tourStaffRecipients = (directorTo: string): string[] => {
  const recipients: string[] = [];
  addRecipient(recipients, hannahEmail);
  addRecipient(recipients, DEFAULT_DIRECTOR_EMAIL);
  addRecipient(recipients, directorTo);
  addRecipient(recipients, GAVIN_TOUR_EMAIL);
  return recipients;
};

export const formatSubmittedAt = (date: Date): string => {
  const iso = date.toISOString();
  try {
    const pacific = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      dateStyle: 'full',
      timeStyle: 'short',
    }).format(date);
    return `${pacific} (${iso})`;
  } catch {
    return iso;
  }
};

const provided = (value: string): string => (value.trim() ? value.trim() : '(not provided)');

/** Appended to the staff note after the confirmation email is attempted. */
export const TOUR_STAFF_CONFIRMATION_SENT = 'Confirmation email was sent successfully!';

/** Appended to the staff note when the confirmation email does not send. */
export const TOUR_STAFF_CONFIRMATION_FAILED =
  'The confirmation email failed to send. Please contact this family another way to let them know their tour is confirmed.';

export interface TourOutboundMail {
  to: string[];
  subject: string;
  text: string;
  replyTo?: string;
}

/** Staff note. Every tour field, the timestamp, the source page, and whether the confirmation email sent. No campus address. */
export const buildStaffEmail = (
  submission: TourSubmission,
  submittedAt: Date,
  directorTo: string,
  confirmationSent: boolean
): TourOutboundMail => ({
  to: tourStaffRecipients(directorTo),
  subject: 'Tour request from the website',
  text: [
    'Tour request',
    '',
    `Source page: ${TOUR_ROUTE}`,
    `Submitted: ${formatSubmittedAt(submittedAt)}`,
    '',
    `Parent name: ${submission.parentName}`,
    `Phone: ${submission.phone}`,
    `Email: ${submission.email}`,
    `How many children they want to enroll: ${submission.childCount}`,
    `Child ages or grades: ${provided(submission.childAges)}`,
    `Program interest: ${provided(submission.programInterest)}`,
    `Preferred days or times: ${provided(submission.preferredTimes)}`,
    `How they heard about us: ${provided(submission.heardAbout)}`,
    'Message:',
    provided(submission.message),
    '',
    `Consent shown: ${TOUR_CONSENT}`,
    '',
    confirmationSent ? TOUR_STAFF_CONFIRMATION_SENT : TOUR_STAFF_CONFIRMATION_FAILED,
  ].join('\n'),
});

/** Parent confirmation. Next steps, Hannah's phone, and Hannah's email. No campus address. */
export const buildParentEmail = (submission: TourSubmission): TourOutboundMail => ({
  to: [submission.email],
  replyTo: hannahEmail,
  subject: 'We received your tour request',
  text: [
    `Hello ${oneLine(submission.parentName)},`,
    '',
    TOUR_CONFIRMATION_SENTENCE,
    '',
    'Hannah',
    organizationName,
    phone,
    hannahEmail,
  ].join('\n'),
});

const dotStuff = (text: string): string =>
  text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map(line => (line.startsWith('.') ? `.${line}` : line))
    .join('\r\n');

/** Same SMTP dialogue as teach: EHLO, AUTH LOGIN, one text body, then QUIT. */
export const tourEmailCommands = (
  config: PlainEmailConfig,
  message: TourOutboundMail
): string[] => {
  const headers = [
    `From: ${config.user}`,
    `To: ${message.to.join(', ')}`,
    ...(message.replyTo ? [`Reply-To: ${oneLine(message.replyTo)}`] : []),
    `Subject: ${oneLine(message.subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    '',
    dotStuff(message.text),
    '.',
    '',
  ];
  return [
    'EHLO community-hub\r\n',
    'AUTH LOGIN\r\n',
    `${Buffer.from(config.user, 'utf8').toString('base64')}\r\n`,
    `${Buffer.from(config.password, 'utf8').toString('base64')}\r\n`,
    `MAIL FROM:<${config.user}>\r\n`,
    ...message.to.map(address => `RCPT TO:<${address}>\r\n`),
    'DATA\r\n',
    headers.join('\r\n'),
    'QUIT\r\n',
  ];
};
