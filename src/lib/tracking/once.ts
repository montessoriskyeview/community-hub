/**
 * Page-lifetime once keys.
 *
 * Click events omit a key so a second click still records. Confirmation
 * views, form_start, and similar one-shot hits pass a key so React 18
 * Strict Mode and remounts cannot send the same hit twice.
 */

const sentOnceKeys = new Set<string>();

export function resetTrackingOnceKeysForTests(): void {
  sentOnceKeys.clear();
}

/** Returns true when this key was already sent on this page lifetime. */
export function shouldSkipOnce(onceKey?: string): boolean {
  if (!onceKey) {
    return false;
  }
  if (sentOnceKeys.has(onceKey)) {
    return true;
  }
  sentOnceKeys.add(onceKey);
  return false;
}
