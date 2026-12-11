/**
 * Fetch a published Google Sheet as CSV text.
 * Throws (so callers can show a retry screen) when the URL is missing, the
 * request fails or is too slow, or the response is an HTML page, which is what
 * a missing/wrong URL returns because of the SPA rewrite in vercel.json.
 */
export async function fetchSheet(url: string | undefined, timeoutMs = 15_000): Promise<string> {
  if (!url) throw new Error('Sheet URL is not configured');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    const text = await res.text();
    if (!res.ok) throw new Error(`Sheet request failed (${res.status})`);
    if (/^\s*<(!doctype|html)/i.test(text)) throw new Error('Sheet returned HTML, not CSV');
    return text;
  } finally {
    clearTimeout(timer);
  }
}
