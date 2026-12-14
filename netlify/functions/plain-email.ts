import tls from 'node:tls';
import {
  PlainEmailConfig,
  nextSmtpWrite,
  plainEmailCommands,
  smtpResponseDone,
} from '../../src/teach/plain-email';

/** Sends one text-only email over implicit TLS (port 465). */
export const sendPlainEmail = (
  config: PlainEmailConfig,
  text: string
): Promise<void> =>
  new Promise((resolve, reject) => {
    const commands = plainEmailCommands(config, text);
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
    socket.on('data', (chunk: Buffer) => {
      buffer += chunk.toString('utf8');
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
