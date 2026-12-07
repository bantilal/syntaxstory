'use client';
import { useEffect, useMemo, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { CopyButton, KV, Result } from '../shared/fields';

type Feed = { updated: string; rates: Record<string, number> };
const POPULAR = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SAR', 'AUD', 'CAD', 'SGD', 'JPY', 'CNY', 'CHF', 'NZD', 'THB', 'MYR', 'QAR', 'KWD', 'BDT', 'LKR', 'NPR', 'PKR', 'ZAR', 'HKD', 'KRW', 'RUB', 'TRY', 'BRL', 'IDR', 'PHP', 'VND'];
let names: Intl.DisplayNames | null = null;
const nameOf = (c: string) => { try { names ??= new Intl.DisplayNames(['en'], { type: 'currency' }); return names.of(c) || c; } catch { return c; } };
const fmt = (n: number, max = 4) => n.toLocaleString('en-IN', { maximumFractionDigits: n >= 100 ? 2 : max });

/** Currency converter with live rates. Pass `from` and `to` to open a ready pair such as USD to INR. */
export default function CurrencyTool({ from = 'USD', to = 'INR' }: { from?: string; to?: string }) {
  const [feed, setFeed] = useState<Feed | null>(null), [error, setError] = useState(''), [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('1'), [a, setA] = useState(from), [b, setB] = useState(to);
  async function load() {
    setLoading(true); setError('');
    try {
      const r = await fetch('/api/rates/'), j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Live rates are not available right now.');
      setFeed(j);
    } catch (e) { setError((e as Error).message); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const codes = useMemo(() => {
    if (!feed) return POPULAR;
    const rest = Object.keys(feed.rates).filter((c) => !POPULAR.includes(c)).sort();
    return [...POPULAR.filter((c) => feed.rates[c]), ...rest];
  }, [feed]);
  const rate = feed && feed.rates[a] && feed.rates[b] ? feed.rates[b] / feed.rates[a] : 0;
  const n = Number(amount), valid = amount !== '' && n >= 0 && Number.isFinite(n);
  const out = valid && rate ? n * rate : 0;
  const swap = () => { setA(b); setB(a); };
  const when = feed ? new Date(feed.updated).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }) + ' IST' : '';
  const picker = (id: string, value: string, set: (v: string) => void, label: string) => (
    <div className="field"><label htmlFor={id}>{label}</label>
      <select id={id} className="input" value={value} onChange={(e) => set(e.target.value)}>{codes.map((c) => <option key={c} value={c}>{c} - {nameOf(c)}</option>)}</select></div>
  );
  return (
    <section className="card lg tool-panel">
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="field"><label htmlFor="cc-amount">Amount</label><input id="cc-amount" className="input" type="number" inputMode="decimal" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
        {picker('cc-from', a, setA, 'From')}
        <div className="actions" style={{ justifyContent: 'center', margin: '4px 0 8px' }}><button type="button" className="btn" onClick={swap} aria-label="Swap currencies"><Icon name="swap" size={16} /> Swap</button></div>
        {picker('cc-to', b, setB, 'To')}
        {!valid && <p className="error">Enter an amount of 0 or more.</p>}
        {error && <p className="error" role="alert">{error} <button type="button" className="btn sm" onClick={load}>Try again</button></p>}
        <p className="small muted">Rates by <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Exchange Rate API</a>. They are market mid rates and update once a day.</p>
      </form>
      <Result label={`${a} to ${b}`} big={loading ? 'Loading...' : rate ? `${fmt(out)} ${b}` : '-'} note={rate ? `${fmt(n, 2)} ${a} = ${fmt(out)} ${b}` : undefined}>
        {rate > 0 && <>
          <KV k={`1 ${a}`} v={`${fmt(rate, 6)} ${b}`} />
          <KV k={`1 ${b}`} v={`${fmt(1 / rate, 6)} ${a}`} />
          <KV k="Rates updated" v={when} />
          <CopyButton text={`${fmt(n, 2)} ${a} = ${fmt(out)} ${b} (1 ${a} = ${fmt(rate, 6)} ${b}, ${when})`} />
        </>}
      </Result>
      {rate > 0 && (
        <div className="well" style={{ gridColumn: '1 / -1' }}>
          <div className="label">QUICK TABLE: {a} TO {b}</div>
          <div className="grid" style={{ marginTop: 8 }}>{[1, 5, 10, 50, 100, 500, 1000, 5000].map((x) => <div className="kv" key={x}><span>{fmt(x, 2)} {a}</span><b>{fmt(x * rate)} {b}</b></div>)}</div>
        </div>
      )}
      <p className="small muted" style={{ gridColumn: '1 / -1' }}>Banks, card networks and money transfer apps add a margin, so the amount you actually get is a little lower. Use this as a guide, not as a quote.</p>
    </section>
  );
}
