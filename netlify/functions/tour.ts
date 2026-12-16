import tls from 'node:tls';
import type { PlainEmailConfig } from '../../src/teach/plain-email';
import { nextSmtpWrite, smtpResponseDone } from '../../src/teach/plain-email';
import { handleTourRequest } from '../../src/tour/handler';

/** Sends one text-only tour email over implicit TLS, same dialogue as teach. */
export const sendTourSmtp = (
  config: PlainEmailConfig,
  commands: string[]
): Promise<void> =>
  new Promise((resolve, reject) => {
    let step = 0;
    let buffer = '';
    const socket = tls.connect({
      host: config.host,
      port: config.port,
      servername: config.host,
    });
    const fail = (error: Error) => {
      socket.destroy();
      reject(error);
    };
    socket.setTimeout(15000, () => fail(new Error('Mail server did not answer.')));
    socket.on('error', fail);
    socket.on('data', (chunk: Buffer | string) => {
      buffer += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      if (!smtpResponseDone(buffer)) {
        return;
      }
      const reply = buffer;
      buffer = '';
      const next = nextSmtpWrite(reply, commands, step);
      if (next.error) {
        fail(new Error(next.error));
        return;
      }
      step = next.step;
      if (next.done || !next.write) {
        socket.end();
        resolve();
        return;
      }
      socket.write(next.write);
    });
  });

export default async (req: Request): Promise<Response> =>
  handleTourRequest(req, process.env, sendTourSmtp);
