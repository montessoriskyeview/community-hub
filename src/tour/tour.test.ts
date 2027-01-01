import { email, phone } from '../config/publicCopy';
import { DEFAULT_DIRECTOR_EMAIL, nextSmtpWrite, readPlainEmailConfig } from '../teach/plain-email';
import {
  TOUR_SUBMIT_EVENT,
  tourFieldParams,
  tourSubmitParams,
} from './analytics';
import { TOUR_CONFIRMATION_SENTENCE, TOUR_CONSENT, TOUR_ROUTE } from './copy';
import {
  buildParentEmail,
  buildStaffEmail,
  GAVIN_TOUR_EMAIL,
  TOUR_STAFF_CONFIRMATION_FAILED,
  TOUR_STAFF_CONFIRMATION_SENT,
  tourEmailCommands,
  tourStaffRecipients,
} from './email';
import { handleTourRequest, SendTourMail } from './handler';
import {
  emptyTourForm,
  parseTourSubmission,
  tourFieldMessages,
  validateTourField,
} from './validate';

const submittedAt = new Date('2026-12-16T05:14:00.000Z');

const mailEnv = {
  TEACH_SMTP_HOST: 'smtp.example.com',
  TEACH_SMTP_PORT: '465',
  TEACH_SMTP_USER: 'desk@example.com',
  TEACH_SMTP_PASSWORD: 'secret-pass',
};

const validBody = {
  parentName: 'Ada Lovelace',
  phone: '(702) 555-0100',
  email: 'ada@example.com',
  childCount: '2',
  childAges: 'Kindergarten and 2nd grade',
  programInterest: 'Part-time',
  preferredTimes: 'Tuesday mornings',
  heardAbout: 'A Facebook group',
  message: 'We would like to visit.',
};

const streetAddress =
  /\b\d{1,6}\s+[A-Za-z0-9.'-]+\s+(Street|St\.?|Avenue|Ave\.?|Road|Rd\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Lane|Ln\.?|Way|Court|Ct\.?|Circle|Cir\.?|Place|Pl\.?)\b/i;

const locationLeak = /latitude|longitude|geo\.position|\bicbm\b|maps\.google|google\.com\/maps/i;

const postTour = (
  body: unknown,
  env: Record<string, string | undefined>,
  send: SendTourMail
) =>
  handleTourRequest(
    new Request('https://montessoriskyeview.com/.netlify/functions/tour', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
    env,
    send,
    submittedAt
  );

const payloadOf = (commands: string[]): string =>
  commands.find(command => command.includes('Content-Type: text/plain')) ?? '';

const requireSubmission = (body: unknown) => {
  const parsed = parseTourSubmission(body);
  if (!parsed.ok) {
    throw new Error('Expected a valid tour request.');
  }
  return parsed.value;
};

describe('tour validation', () => {
  it('requires parent name, phone, email, and how many children', () => {
    const parsed = parseTourSubmission({});
    expect(parsed.ok).toBe(false);
    if (parsed.ok) {
      return;
    }
    expect(parsed.fields.parentName).toBe(tourFieldMessages.parentName);
    expect(parsed.fields.phone).toBe(tourFieldMessages.phone);
    expect(parsed.fields.email).toBe(tourFieldMessages.emailMissing);
    expect(parsed.fields.childCount).toBe(tourFieldMessages.childCount);
    expect(parsed.fields.programInterest).toBeUndefined();
  });

  it('rejects a short phone, a broken email, and a child count outside 1 through 6+', () => {
    const parsed = parseTourSubmission({
      ...validBody,
      phone: '555-0100',
      email: 'not-an-email',
      childCount: '7',
    });
    expect(parsed.ok).toBe(false);
    if (parsed.ok) {
      return;
    }
    expect(parsed.fields.phone).toBe(tourFieldMessages.phone);
    expect(parsed.fields.email).toBe(tourFieldMessages.emailInvalid);
    expect(parsed.fields.childCount).toBe(tourFieldMessages.childCount);
    expect(parseTourSubmission({ ...validBody, childCount: '6' }).ok).toBe(false);
    expect(parseTourSubmission({ ...validBody, childCount: '6+' }).ok).toBe(true);
    expect(parseTourSubmission({ ...validBody, childCount: '1' }).ok).toBe(true);
  });

  it('checks one field with the same rules as a full submit', () => {
    expect(validateTourField('phone', { ...emptyTourForm(), phone: '555-0100' })).toBe(
      tourFieldMessages.phone
    );
    expect(
      validateTourField('email', { ...emptyTourForm(), email: 'not-an-email' })
    ).toBe(tourFieldMessages.emailInvalid);
    expect(
      validateTourField('phone', { ...emptyTourForm(), phone: '702-555-0100' })
    ).toBeUndefined();
  });

  it('accepts a complete request and drops address fields', () => {
    const parsed = parseTourSubmission({
      ...validBody,
      email: 'Ada@Example.com',
      programInterest: '',
      streetAddress: '456 Example Road',
      latitude: 'LATITUDE-LEAK',
      longitude: 'LONGITUDE-LEAK',
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) {
      return;
    }
    expect(parsed.value.email).toBe('ada@example.com');
    expect(parsed.value.programInterest).toBe('');
    expect(parsed.value).not.toHaveProperty('streetAddress');
    expect(parsed.value).not.toHaveProperty('latitude');
    expect(JSON.stringify(parsed.value)).not.toContain('456 Example Road');
    expect(JSON.stringify(parsed.value)).not.toContain('LATITUDE-LEAK');
  });

  it('strips control characters and keeps message line breaks', () => {
    expect(
      parseTourSubmission({
        ...validBody,
        parentName: 'Ada\u0000Lovelace',
        message: 'Line one\u0000\r\n\n\nLine two\u000b',
      })
    ).toEqual({
      ok: true,
      value: {
        ...validBody,
        parentName: 'Ada Lovelace',
        message: 'Line one\n\nLine two',
      },
    });
  });
});

describe('tour emails', () => {
  it('confirms to the parent within 2 business days and leaves out any street address', () => {
    const submission = requireSubmission({
      ...validBody,
      message: 'My house is 123 Example Street.',
      heardAbout: 'LATITUDE-LEAK LONGITUDE-LEAK',
    });
    const parent = buildParentEmail(submission);
    expect(parent.text).toContain(TOUR_CONFIRMATION_SENTENCE);
    expect(parent.text).toContain(phone);
    expect(parent.text).toContain(email);
    expect(parent.text).toContain('Hello Ada Lovelace,');
    expect(parent.text).not.toContain('123 Example Street');
    expect(parent.text).not.toContain('LATITUDE-LEAK');
    expect(parent.text).not.toContain('LONGITUDE-LEAK');
    expect(parent.text).not.toContain('89149');
    expect(parent.text).not.toMatch(streetAddress);
    expect(parent.text).not.toMatch(locationLeak);
    expect(parent.to).toEqual(['ada@example.com']);
    expect(parent.replyTo).toBe(email);
  });

  it('gives Hannah every field, the timestamp, and the source page', () => {
    const submission = requireSubmission({
      ...validBody,
      streetAddress: '456 Example Road',
      latitude: 'LATITUDE-LEAK',
      longitude: 'LONGITUDE-LEAK',
    });
    const staff = buildStaffEmail(submission, submittedAt, email, true);
    expect(staff.to).toEqual([email]);
    expect(staff.subject).toBe('Tour request from the website');
    expect(staff.text.endsWith(TOUR_STAFF_CONFIRMATION_SENT)).toBe(true);
    expect(staff.text.indexOf(`Consent shown: ${TOUR_CONSENT}`)).toBeLessThan(
      staff.text.indexOf(TOUR_STAFF_CONFIRMATION_SENT)
    );
    expect(staff.text).not.toContain(TOUR_STAFF_CONFIRMATION_FAILED);
    expect(staff.text).toContain(`Source page: ${TOUR_ROUTE}`);
    expect(staff.text).toContain(submittedAt.toISOString());
    expect(staff.text).toContain('Parent name: Ada Lovelace');
    expect(staff.text).toContain('Phone: (702) 555-0100');
    expect(staff.text).toContain('Email: ada@example.com');
    expect(staff.text).toContain('How many children they want to enroll: 2');
    expect(staff.text).toContain('Child ages or grades: Kindergarten and 2nd grade');
    expect(staff.text).toContain('Program interest: Part-time');
    expect(staff.text).toContain('Preferred days or times: Tuesday mornings');
    expect(staff.text).toContain('How they heard about us: A Facebook group');
    expect(staff.text).toContain('We would like to visit.');
    expect(staff.text).toContain(`Consent shown: ${TOUR_CONSENT}`);
    expect(staff.text).not.toContain('456 Example Road');
    expect(staff.text).not.toContain('LATITUDE-LEAK');
    expect(staff.text).not.toMatch(locationLeak);

    const failed = buildStaffEmail(submission, submittedAt, email, false);
    expect(failed.subject).toBe('Tour request from the website');
    expect(failed.text.endsWith(TOUR_STAFF_CONFIRMATION_FAILED)).toBe(true);
    expect(failed.text).not.toContain(TOUR_STAFF_CONFIRMATION_SENT);
  });

  it('does not invent an address for Gavin', () => {
    expect(GAVIN_TOUR_EMAIL).toBeNull();
    expect(email).toBe(DEFAULT_DIRECTOR_EMAIL);
    expect(email).toBe('nwlvmontessori@gmail.com');
    expect(tourStaffRecipients(email)).toEqual(['nwlvmontessori@gmail.com']);
    expect(tourStaffRecipients('Gavin')).toEqual(['nwlvmontessori@gmail.com']);
    expect(tourStaffRecipients('director@example.com')).toEqual([
      'nwlvmontessori@gmail.com',
      'director@example.com',
    ]);
  });

  it('speaks the same SMTP dialogue as teach and keeps the note in plain text', () => {
    const config = readPlainEmailConfig(mailEnv);
    expect(config).not.toBeNull();
    const submission = requireSubmission({
      ...validBody,
      message: '.Visit Tuesday',
    });
    const staff = buildStaffEmail(submission, submittedAt, config!.to, true);
    const commands = tourEmailCommands(config!, staff);
    const payload = payloadOf(commands);
    expect(payload).toContain('Content-Type: text/plain; charset=utf-8');
    expect(payload).toContain('..Visit Tuesday');
    expect(commands[commands.length - 1]).toBe('QUIT\r\n');
    expect(commands.join('')).not.toContain('secret-pass');
    expect(commands.join('')).not.toContain('<html');
    expect(commands.filter(command => command.startsWith('RCPT TO:'))).toEqual([
      'RCPT TO:<nwlvmontessori@gmail.com>\r\n',
    ]);

    let step = 0;
    const replies = ['220 ready', ...commands.map(() => '250 ok')];
    const steps = replies.map(reply => {
      const next = nextSmtpWrite(reply, commands, step);
      step = next.step;
      return next;
    });
    expect(steps.map(next => next.error)).toEqual(replies.map(() => undefined));
    expect(steps.slice(0, -1).map(next => next.write)).toEqual(commands);
    expect(steps[steps.length - 1]).toEqual({ step: commands.length, done: true });
  });
});

describe('tour handler', () => {
  it('emails Hannah and confirms to the parent', async () => {
    const sent: string[][] = [];
    const send: SendTourMail = async (_config, commands) => {
      sent.push(commands);
    };
    const response = await postTour(validBody, mailEnv, send);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      confirmation: TOUR_CONFIRMATION_SENTENCE,
    });
    expect(sent).toHaveLength(2);
    expect(payloadOf(sent[0])).toContain(TOUR_CONFIRMATION_SENTENCE);
    expect(payloadOf(sent[0])).not.toMatch(streetAddress);
    expect(sent[0].some(command => command.startsWith('RCPT TO:<ada@example.com>'))).toBe(
      true
    );
    expect(payloadOf(sent[1])).toContain('Subject: Tour request from the website');
    expect(payloadOf(sent[1])).toContain('Source page: /tour');
    expect(payloadOf(sent[1])).toContain('Parent name: Ada Lovelace');
    expect(payloadOf(sent[1])).toContain(TOUR_STAFF_CONFIRMATION_SENT);
    expect(payloadOf(sent[1])).not.toContain(TOUR_STAFF_CONFIRMATION_FAILED);
  });

  it('shows phone and email when SMTP fails and still tries both notes', async () => {
    const sent: string[][] = [];
    const send: SendTourMail = async (_config, commands) => {
      sent.push(commands);
      throw new Error('smtp down');
    };
    const response = await postTour(validBody, mailEnv, send);
    expect(sent).toHaveLength(2);
    expect(payloadOf(sent[1])).toContain('Subject: Tour request from the website');
    expect(payloadOf(sent[1])).toContain(TOUR_STAFF_CONFIRMATION_FAILED);
    expect(payloadOf(sent[1])).not.toContain(TOUR_STAFF_CONFIRMATION_SENT);
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      smtpFailed: true,
      phone: '(760) 534-0671',
      email: 'nwlvmontessori@gmail.com',
    });
  });

  it('tells the teachers when only the confirmation email fails', async () => {
    const sent: string[][] = [];
    const send: SendTourMail = async (_config, commands) => {
      sent.push(commands);
      if (commands.some(command => command.startsWith('RCPT TO:<ada@example.com>'))) {
        throw new Error('confirmation smtp down');
      }
    };
    const response = await postTour(validBody, mailEnv, send);
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      smtpFailed: true,
      phone: '(760) 534-0671',
      email: 'nwlvmontessori@gmail.com',
    });
    expect(sent).toHaveLength(2);
    expect(payloadOf(sent[1])).toContain('Subject: Tour request from the website');
    expect(payloadOf(sent[1])).toContain(TOUR_STAFF_CONFIRMATION_FAILED);
    expect(
      sent[1].some(command => command.startsWith('RCPT TO:<nwlvmontessori@gmail.com>'))
    ).toBe(true);
  });

  it('shows phone and email when mail is not configured', async () => {
    const send = jest.fn();
    const response = await postTour(validBody, {}, send);
    expect(send).not.toHaveBeenCalled();
    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body.smtpFailed).toBe(true);
    expect(body.phone).toBe(phone);
    expect(body.email).toBe(email);
    expect(JSON.stringify(body)).not.toContain(TOUR_CONFIRMATION_SENTENCE);
  });

  it('does not send mail when required fields are missing', async () => {
    const send = jest.fn();
    const response = await postTour({ parentName: 'Ada Lovelace' }, mailEnv, send);
    expect(response.status).toBe(400);
    expect(send).not.toHaveBeenCalled();
    const body = await response.json();
    expect(body.ok).toBe(false);
    expect(body.smtpFailed).toBeUndefined();
    expect(body.fields.phone).toBe(tourFieldMessages.phone);
    expect(body.fields.email).toBe(tourFieldMessages.emailMissing);
    expect(body.fields.childCount).toBe(tourFieldMessages.childCount);
  });
});

describe('tour analytics', () => {
  it('names a successful submit without an address or coordinates', () => {
    expect(TOUR_SUBMIT_EVENT).toBe('tour_submit');
    const params = tourSubmitParams({ childCount: '6+', programInterest: 'Not sure' });
    expect(params).toEqual({
      source_page: '/tour',
      child_count: '6+',
      program_interest: 'Not sure',
    });
    expect(JSON.stringify(params)).not.toMatch(streetAddress);
    expect(JSON.stringify(params)).not.toMatch(locationLeak);
    expect(JSON.stringify(params)).not.toContain('89149');
    expect(tourSubmitParams({ childCount: '1', programInterest: '' }).program_interest).toBe(
      'not_specified'
    );
  });

  it('records a field name and whether it was filled, never the typed value', () => {
    expect(tourFieldParams('email', 'ada@example.com')).toEqual({
      form_name: 'tour',
      field_name: 'email',
      filled: true,
    });
    expect(tourFieldParams('message', '   ')).toEqual({
      form_name: 'tour',
      field_name: 'message',
      filled: false,
    });
    expect(JSON.stringify(tourFieldParams('parentName', 'Ada Lovelace'))).not.toContain(
      'Ada Lovelace'
    );
  });
});
