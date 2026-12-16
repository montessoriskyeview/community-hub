import { email, phone } from '../config/publicCopy';
import { PlainEmailConfig, readPlainEmailConfig } from '../teach/plain-email';
import { TOUR_CONFIRMATION_SENTENCE } from './copy';
import { buildParentEmail, buildStaffEmail, tourEmailCommands } from './email';
import { parseTourSubmission } from './validate';

export type SendTourMail = (
  config: PlainEmailConfig,
  commands: string[]
) => Promise<void>;

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });

const smtpFailure = (): Response =>
  json(503, {
    ok: false,
    smtpFailed: true,
    phone,
    email,
  });

/**
 * Emails the tour request to Hannah (and the teach director inbox when that
 * address is different) and sends the parent a confirmation.
 * Tour leads are not stored.
 */
export const handleTourRequest = async (
  req: Request,
  env: Record<string, string | undefined>,
  send: SendTourMail,
  now: Date = new Date()
): Promise<Response> => {
  if (req.method !== 'POST') {
    return json(405, { ok: false, error: 'Use the tour form to request a tour.' });
  }

  const declaredLength = Number(req.headers.get('content-length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > 20000) {
    return json(400, { ok: false, error: 'That tour request is too long.' });
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return json(400, { ok: false, error: 'The tour request could not be read.' });
  }

  const parsed = parseTourSubmission(payload);
  if (!parsed.ok) {
    return json(400, { ok: false, fields: parsed.fields });
  }

  const config = readPlainEmailConfig(env);
  if (!config) {
    return smtpFailure();
  }

  const messages = [
    buildStaffEmail(parsed.value, now, config.to),
    buildParentEmail(parsed.value),
  ];
  let failed = false;
  for (const message of messages) {
    try {
      await send(config, tourEmailCommands(config, message));
    } catch {
      failed = true;
      console.error('Tour email failed');
    }
  }
  if (failed) {
    return smtpFailure();
  }

  return json(200, {
    ok: true,
    confirmation: TOUR_CONFIRMATION_SENTENCE,
  });
};
