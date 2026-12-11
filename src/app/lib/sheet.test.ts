import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchSheet } from './sheet';

const mockFetch = (body: string, ok = true, status = 200) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, status, text: () => Promise.resolve(body) }));

afterEach(() => vi.unstubAllGlobals());

describe('fetchSheet', () => {
  it('returns CSV text', async () => {
    mockFetch('a,b\n1,2');
    await expect(fetchSheet('https://x')).resolves.toBe('a,b\n1,2');
  });
  it('rejects a missing URL', async () => {
    await expect(fetchSheet(undefined)).rejects.toThrow(/not configured/);
  });
  it('rejects an HTML page', async () => {
    mockFetch('<!DOCTYPE html><html lang="en">');
    await expect(fetchSheet('https://x')).rejects.toThrow(/HTML/);
  });
  it('rejects a failed response', async () => {
    mockFetch('oops', false, 404);
    await expect(fetchSheet('https://x')).rejects.toThrow(/404/);
  });
});
