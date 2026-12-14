import { getStore } from '@netlify/blobs';
import { handleTeachRequest } from '../../src/teach/handler';
import { readPlainEmailConfig } from '../../src/teach/plain-email';
import { TeachStore } from '../../src/teach/store';
import { sendPlainEmail } from './plain-email';

const blobs = (): TeachStore => {
  const store = getStore({
    name: 'teach-signups',
    consistency: 'strong',
  });
  return {
    async get(key) {
      const found = await store.getWithMetadata(key, {
        type: 'text',
        consistency: 'strong',
      });
      if (!found?.data || !found.etag) {
        return null;
      }
      return { value: found.data, etag: found.etag };
    },
    async set(key, value, ifMatch) {
      const written = await store.set(
        key,
        value,
        ifMatch === null ? { onlyIfNew: true } : { onlyIfMatch: ifMatch }
      );
      return written.modified;
    },
    async list() {
      const result = await store.list({ prefix: 'week/' });
      return result.blobs.map(blob => ({ key: blob.key, size: 0 }));
    },
  };
};

const directorMail = readPlainEmailConfig(process.env);

export default async (req: Request): Promise<Response> =>
  handleTeachRequest(req, blobs(), {
    adminSecret: process.env.TEACH_ADMIN_SECRET,
    notify: directorMail
      ? text => sendPlainEmail(directorMail, text)
      : undefined,
  });
