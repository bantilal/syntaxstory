// Live currency rates from the free open.er-api.com feed (no key needed, updated once a day).
// Cached for an hour in memory. If the feed is down, the last good copy is served instead.
import { memo } from './cache';

export type Rates = { base: 'USD'; updated: string; rates: Record<string, number> };
const g = globalThis as unknown as { __lastRates?: Rates };

async function load(): Promise<Rates> {
  const r = await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(8000), cache: 'no-store' });
  const j = await r.json();
  if (!r.ok || j.result !== 'success' || typeof j.rates?.INR !== 'number') throw new Error('rates feed failed');
  const rates: Record<string, number> = {};
  for (const [k, v] of Object.entries(j.rates)) if (/^[A-Z]{3}$/.test(k) && typeof v === 'number' && v > 0) rates[k] = v;
  return (g.__lastRates = { base: 'USD', updated: new Date(j.time_last_update_unix * 1000).toISOString(), rates });
}

export async function getRates(): Promise<Rates | null> {
  try { return await memo('rates', load, 60 * 60 * 1000); } catch { return g.__lastRates ?? null; }
}
