const env = (import.meta as any).env;

export const APP_CONFIG = {
  SHEET_URL: env?.VITE_GOOGLE_SHEET_URL || "https://fallback-url.com",
  TRUTH_SHEET_URL: env.VITE_TRUTH_SHEET_URL,
  SPY_SHEET_URL: env.VITE_SPY_SHEET_URL,
  SPICY_SHEET_URL: env.VITE_SPICY_SHEET_URL,
  IS_PRODUCTION: env?.PROD,
  // Monetag Rewarded Interstitial zone; leave unset to unlock dares without an ad.
  REWARDED_ZONE_ID: String(env.VITE_REWARDED_ZONE_ID || ""),
};