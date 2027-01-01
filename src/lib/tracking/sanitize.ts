/**
 * Drop personally identifiable information before a hit is queued.
 *
 * The catalog already forbids PII parameters. This gate is the last
 * check: even a raw `trackEvent` call cannot send a name, email address,
 * phone number, message, or street address to GA4.
 */

const BLOCKED_PARAM_KEYS = new Set([
  'email',
  'phone',
  'name',
  'parent_name',
  'parentname',
  'message',
  'address',
  'street',
  'child_ages',
  'childages',
  'heard_about',
  'heardabout',
  'preferred_times',
  'preferredtimes',
]);

/** Keys that may contain digits or slashes without being a phone number. */
const PHONE_SAFE_KEYS = new Set([
  'send_to',
  'page_location',
  'page_path',
  'page_title',
  'page_referrer',
  'destination',
  'item_id',
  'source_page',
  'cta_location',
  'form_name',
  'cta_name',
  'content_type',
  'method',
  'program_interest',
  'child_count',
  'field_name',
  'filled',
  'event_category',
  'event_label',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'referrer_host',
  'ai_source',
  'currency',
  'transport_type',
]);

const EMAIL_VALUE = /[^\s@]+@[^\s@]+\.[^\s@]+/;

function digitCount(value: string): number {
  return (value.match(/\d/g) || []).length;
}

function looksLikePhone(value: string): boolean {
  if (digitCount(value) < 10) {
    return false;
  }
  return /^[\d\s().+-]+$/.test(value.trim());
}

function isBlockedKey(key: string): boolean {
  return BLOCKED_PARAM_KEYS.has(key.replace(/[\s-]/g, '_').toLowerCase());
}

function isBlockedString(key: string, value: string): boolean {
  if (value.includes('@') || EMAIL_VALUE.test(value)) {
    return true;
  }
  if (!PHONE_SAFE_KEYS.has(key) && looksLikePhone(value)) {
    return true;
  }
  return false;
}

/**
 * Return a copy of `parameters` with PII keys and values removed.
 * Unknown nested objects are dropped. Failures return an empty object
 * so a bad payload cannot throw into the React tree.
 */
export function sanitizeEventParams(
  parameters?: Record<string, unknown> | null
): Record<string, unknown> | undefined {
  if (!parameters) {
    return undefined;
  }
  try {
    const clean: Record<string, unknown> = {};
    Object.keys(parameters).forEach(key => {
      if (isBlockedKey(key)) {
        return;
      }
      const value = parameters[key];
      if (value === undefined || value === null) {
        return;
      }
      if (typeof value === 'string') {
        if (isBlockedString(key, value)) {
          return;
        }
        clean[key] = value;
        return;
      }
      if (typeof value === 'number' || typeof value === 'boolean') {
        clean[key] = value;
      }
    });
    return clean;
  } catch {
    return {};
  }
}
