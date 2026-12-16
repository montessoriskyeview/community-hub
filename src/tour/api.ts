import { email, phone } from '../config/publicCopy';
import { TOUR_ENDPOINT } from './copy';
import { TourFieldErrors, TourSubmission } from './types';

interface TourResponseBody {
  ok?: boolean;
  smtpFailed?: boolean;
  phone?: string;
  email?: string;
  fields?: TourFieldErrors;
  error?: string;
}

export class TourSubmitError extends Error {
  readonly smtpFailed: boolean;
  readonly fields: TourFieldErrors;
  readonly phone: string;
  readonly email: string;

  constructor(options: {
    message: string;
    smtpFailed: boolean;
    fields?: TourFieldErrors;
    phone?: string;
    email?: string;
  }) {
    super(options.message);
    this.name = 'TourSubmitError';
    this.smtpFailed = options.smtpFailed;
    this.fields = options.fields ?? {};
    this.phone = options.phone || phone;
    this.email = options.email || email;
  }
}

const readBody = async (response: Response): Promise<TourResponseBody> => {
  try {
    return (await response.json()) as TourResponseBody;
  } catch {
    return {};
  }
};

const hasFieldErrors = (fields: TourFieldErrors | undefined): fields is TourFieldErrors =>
  Boolean(fields && Object.values(fields).some(value => Boolean(value)));

/** Posts the tour request. Network and mail failures surface Hannah's phone and email. */
export const submitTourRequest = async (submission: TourSubmission): Promise<void> => {
  let response: Response;
  try {
    response = await fetch(TOUR_ENDPOINT, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        parentName: submission.parentName,
        phone: submission.phone,
        email: submission.email,
        childCount: submission.childCount,
        childAges: submission.childAges,
        programInterest: submission.programInterest,
        preferredTimes: submission.preferredTimes,
        heardAbout: submission.heardAbout,
        message: submission.message,
      }),
    });
  } catch {
    throw new TourSubmitError({
      message: 'Mail could not be sent.',
      smtpFailed: true,
    });
  }

  const body = await readBody(response);
  if (response.ok && body.ok === true) {
    return;
  }
  if (!body.smtpFailed && hasFieldErrors(body.fields)) {
    throw new TourSubmitError({
      message: 'Please fix the highlighted fields.',
      smtpFailed: false,
      fields: body.fields,
    });
  }
  throw new TourSubmitError({
    message: 'Mail could not be sent.',
    smtpFailed: true,
    phone: body.phone,
    email: body.email,
  });
};
