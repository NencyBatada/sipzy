import { APP_CONFIG } from '../../config';

/**
 * Open the Monetag Direct Link ad in a new tab.
 *
 * Must be called synchronously inside a click handler (before any `await`),
 * otherwise mobile browsers treat it as a popup and block it.
 * Returns false when no Direct Link is configured; callers then unlock
 * straight away so players are never stuck.
 */
export function openUnlockAd(): boolean {
  const url = APP_CONFIG.UNLOCK_AD_URL;
  if (!url) return false;
  // With 'noopener' window.open returns null even on success, so don't check it.
  window.open(url, '_blank', 'noopener');
  return true;
}
