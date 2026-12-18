const EMAIL_KEY = 'msv-teach-email';
const NAME_KEY = 'msv-teach-name';
const TOKEN_KEY = 'msv-teach-tokens';
const ADMIN_KEY = 'msv-teach-admin';
/** Confirmed screening. Exact key from the request-flow spec. */
const SCREENED_KEY = 'screenedBefore';
/** Last age group id chosen in the request flow. */
const AGE_GROUP_KEY = 'lastAgeGroup';

export interface CancelToken {
  token: string;
  weekStart: string;
}

const memoryTokens: Record<string, CancelToken> = {};
let memoryEmail = '';
let memoryName = '';
let memoryAdmin = '';

const storage = (): Storage | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

const session = (): Storage | null => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

export const loadTeachEmail = (): string => {
  const box = storage();
  if (!box) {
    return memoryEmail;
  }
  return box.getItem(EMAIL_KEY) ?? '';
};

export const saveTeachEmail = (email: string): void => {
  memoryEmail = email;
  const box = storage();
  if (!box) {
    return;
  }
  box.setItem(EMAIL_KEY, email);
};

export const loadTeachName = (): string => {
  const box = storage();
  if (!box) {
    return memoryName;
  }
  return box.getItem(NAME_KEY) ?? '';
};

export const saveTeachName = (name: string): void => {
  memoryName = name;
  const box = storage();
  if (!box) {
    return;
  }
  box.setItem(NAME_KEY, name);
};

export const loadCancelTokens = (): Record<string, CancelToken> => {
  const box = storage();
  if (!box) {
    return { ...memoryTokens };
  }
  try {
    const parsed = JSON.parse(box.getItem(TOKEN_KEY) ?? '{}') as Record<
      string,
      CancelToken
    >;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const saveCancelToken = (
  claimId: string,
  token: string,
  weekStart: string
): void => {
  const tokens = loadCancelTokens();
  tokens[claimId] = { token, weekStart };
  memoryTokens[claimId] = { token, weekStart };
  const box = storage();
  if (!box) {
    return;
  }
  box.setItem(TOKEN_KEY, JSON.stringify(tokens));
};

export const dropCancelToken = (claimId: string): void => {
  const tokens = loadCancelTokens();
  delete tokens[claimId];
  delete memoryTokens[claimId];
  const box = storage();
  if (!box) {
    return;
  }
  box.setItem(TOKEN_KEY, JSON.stringify(tokens));
};

const readItem = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeItem = (key: string, value: string): void => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable or blocked.
  }
};

/** True only when the stored flag is the string "true". */
export const loadScreenedBefore = (): boolean => readItem(SCREENED_KEY) === 'true';

export const saveScreenedBefore = (): void => {
  writeItem(SCREENED_KEY, 'true');
};

export const loadLastAgeGroup = (): string | null => readItem(AGE_GROUP_KEY);

export const saveLastAgeGroup = (ageGroup: string): void => {
  writeItem(AGE_GROUP_KEY, ageGroup);
};

export const loadAdminSecret = (): string => {
  const box = session();
  if (!box) {
    return memoryAdmin;
  }
  return box.getItem(ADMIN_KEY) ?? '';
};

export const saveAdminSecret = (secret: string): void => {
  memoryAdmin = secret;
  const box = session();
  if (!box) {
    return;
  }
  if (secret) {
    box.setItem(ADMIN_KEY, secret);
  } else {
    box.removeItem(ADMIN_KEY);
  }
};
