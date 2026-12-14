export interface StoredValue {
  value: string;
  etag: string;
}

export interface TeachStore {
  get(key: string): Promise<StoredValue | null>;
  /**
   * ifMatch null inserts only when the key is absent.
   * A string writes only when the current etag still matches.
   */
  set(key: string, value: string, ifMatch: string | null): Promise<boolean>;
  list(): Promise<Array<{ key: string; size: number }>>;
}

export const byteLength = (value: string): number => {
  let bytes = 0;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code < 0x80) {
      bytes += 1;
    } else if (code < 0x800) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      index += 1;
    } else {
      bytes += 3;
    }
  }
  return bytes;
};

export class MemoryTeachStore implements TeachStore {
  private seq = 1;
  private objects = new Map<string, StoredValue>();

  async get(key: string): Promise<StoredValue | null> {
    const found = this.objects.get(key);
    return found ? { ...found } : null;
  }

  async set(key: string, value: string, ifMatch: string | null): Promise<boolean> {
    const current = this.objects.get(key) ?? null;
    if (ifMatch === null) {
      if (current) {
        return false;
      }
    } else if (!current || current.etag !== ifMatch) {
      return false;
    }
    const etag = String(this.seq);
    this.seq += 1;
    this.objects.set(key, { value, etag });
    return true;
  }

  async list(): Promise<Array<{ key: string; size: number }>> {
    return Array.from(this.objects.entries()).map(([key, stored]) => ({
      key,
      size: byteLength(stored.value),
    }));
  }
}
