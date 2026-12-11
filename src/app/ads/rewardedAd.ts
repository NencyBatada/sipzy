import { APP_CONFIG } from '../../config';

/**
 * Show a Monetag rewarded ad if one is set up, then resolve.
 *
 * Monetag's rewarded SDK exposes `window.show_<zoneId>()`, which returns a promise
 * that resolves once the ad has been watched. If no zone is configured, the SDK isn't
 * loaded (ad blocker) or there's no ad to show, we resolve anyway so players are
 * never stuck: the unlock is a nice-to-have revenue source, not a hard gate.
 */
export async function showRewardedAd(timeoutMs = 60_000): Promise<'watched' | 'skipped'> {
  const zone = APP_CONFIG.REWARDED_ZONE_ID;
  const show = zone ? (window as any)[`show_${zone}`] : undefined;
  if (typeof show !== 'function') return 'skipped';

  try {
    await Promise.race([
      show(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('ad timeout')), timeoutMs)),
    ]);
    return 'watched';
  } catch {
    return 'skipped';
  }
}
