const env = (import.meta as any).env;

export const APP_CONFIG = {
  SHEET_URL: env?.VITE_GOOGLE_SHEET_URL || "https://fallback-url.com",
  TRUTH_SHEET_URL: env.VITE_TRUTH_SHEET_URL,
  SPY_SHEET_URL: env.VITE_SPY_SHEET_URL,
  SPICY_SHEET_URL: env.VITE_SPICY_SHEET_URL,
  IS_PRODUCTION: env?.PROD,
  MONETAG_ZONE_ID: String(env.VITE_MONETAG_ZONE_ID || ""),
};