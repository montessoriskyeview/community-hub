export interface PlainEmailConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  to: string;
}

const addressOk = (value: string): boolean =>
  /^[^\s<>"\r\n]+@[^\s<>"\r\n]+$/.test(value);

/** School inbox used when TEACH_DIRECTOR_EMAIL is not set. */
export const DEFAULT_DIRECTOR_EMAIL = 'nwlvmontessori@gmail.com';

export const readPlainEmailConfig = (
  env: Record<string, string | undefined>
): PlainEmailConfig | null => {
  const host = env.TEACH_SMTP_HOST?.trim() ?? '';
  const user = env.TEACH_SMTP_USER?.trim() ?? '';
  const password = env.TEACH_SMTP_PASSWORD ?? '';
  const to = env.TEACH_DIRECTOR_EMAIL?.trim() || DEFAULT_DIRECTOR_EMAIL;
  const port = Number(env.TEACH_SMTP_PORT || '465');
  if (
    !host ||
    !user ||
    !password ||
    !addressOk(user) ||
    !addressOk(to) ||
    !Number.isInteger(port) ||
    port <= 0
  ) {
    return null;
  }
  return { host, port, user, password, to };
};

export const oneLine = (text: string): string => text.replace(/[\r\n]+/g, ' ').trim();

/** SMTP dialogue for one text-only note. The password is base64 for AUTH LOGIN. */
export const plainEmailCommands = (config: PlainEmailConfig, text: string): string[] => {
  const line = oneLine(text);
  const body = line.startsWith('.') ? `.${line}` : line;
  const data = [
    `From: ${config.user}`,
    `To: ${config.to}`,
    `Subject: ${line}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    '',
    body,
    '.',
    '',
  ].join('\r\n');
  return [
    'EHLO community-hub\r\n',
    'AUTH LOGIN\r\n',
    `${Buffer.from(config.user, 'utf8').toString('base64')}\r\n`,
    `${Buffer.from(config.password, 'utf8').toString('base64')}\r\n`,
    `MAIL FROM:<${config.user}>\r\n`,
    `RCPT TO:<${config.to}>\r\n`,
    'DATA\r\n',
    data,
    'QUIT\r\n',
  ];
};

export const smtpResponseDone = (buffer: string): boolean => {
  const lines = buffer.split(/\r?\n/).filter(line => line.length > 0);
  if (lines.length === 0) {
    return false;
  }
  return /^\d{3} /.test(lines[lines.length - 1]);
};

export const nextSmtpWrite = (
  reply: string,
  commands: string[],
  step: number
): { step: number; write?: string; done?: boolean; error?: string } => {
  const code = Number(reply.slice(0, 3));
  if (!Number.isFinite(code) || reply.trim().length < 3) {
    return { step, error: 'Mail server did not answer.' };
  }
  if (code >= 400) {
    return { step, error: `Mail server refused the note (${code}).` };
  }
  if (step >= commands.length) {
    return { step, done: true };
  }
  const write = commands[step];
  return write === undefined ? { step, done: true } : { step: step + 1, write };
};
