/**
 * Consent helpers for Google tracking.
 *
 * The site already uses Google Consent Mode. Defaults grant analytics
 * storage and deny advertising storage until the visitor chooses.
 * Tracking functions still queue commands; Google withholds cookies
 * according to the current consent state.
 */

import {
  CONSENT_STORAGE_KEY,
  GOOGLE_TAG_CONSENT_DEFAULT,
} from './config';
import { sendGtagCommand } from './client';

export interface IStoredTrackingConsent {
  analytics?: boolean;
  ads?: boolean;
  marketing?: boolean;
  decided?: boolean;
}

export interface IGoogleConsentState {
  analytics_storage: 'granted' | 'denied';
  ad_storage: 'granted' | 'denied';
  ad_user_data: 'granted' | 'denied';
  ad_personalization: 'granted' | 'denied';
}

export function consentStateFromStored(
  stored: IStoredTrackingConsent | null
): IGoogleConsentState {
  if (!stored) {
    return { ...GOOGLE_TAG_CONSENT_DEFAULT };
  }
  return {
    analytics_storage: stored.analytics ? 'granted' : 'denied',
    ad_storage: stored.ads ? 'granted' : 'denied',
    ad_user_data: stored.marketing ? 'granted' : 'denied',
    ad_personalization: stored.marketing ? 'granted' : 'denied',
  };
}

export function readStoredTrackingConsent(): IStoredTrackingConsent | null {
  try {
    if (typeof window === 'undefined') {
      return null;
    }
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const stored = JSON.parse(raw) as IStoredTrackingConsent;
    if (!stored || typeof stored !== 'object') {
      return null;
    }
    return stored;
  } catch {
    return null;
  }
}

export function applyStoredConsent(): boolean {
  const stored = readStoredTrackingConsent();
  if (!stored) {
    return false;
  }
  return sendGtagCommand('consent', 'update', consentStateFromStored(stored));
}

export function updateTrackingConsent(
  consent: IGoogleConsentState
): boolean {
  return sendGtagCommand('consent', 'update', consent);
}
