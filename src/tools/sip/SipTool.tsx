'use client';
import { useState } from 'react';
import { CopyButton, Donut, KV, Range, Result } from '../shared/fields';
import { sip } from './calc';
import { inr } from '@/lib/format';

export default function SipTool() {
  const [m, setM] = useState(5000), [r, setR] = useState(12), [y, setY] = useState(10), [s, setS] = useState(0);
  const out = sip(m || 0, r || 0, y || 0, s || 0);
  const max = out.value || 1;
  return (
    <section className="card lg tool-panel">
      <form onSubmit={(e) => e.preventDefault()}>
        <Range id="m" label="Monthly amount" prefix="Rs " value={m} onChange={setM} min={100} max={100000} step={100} />
        <Range id="r" label="Expected return (per year)" suffix=" %" value={r} onChange={setR} min={0} max={30} step={0.5} />
        <Range id="y" label="Years" value={y} onChange={setY} min={1} max={40} />
        <Range id="s" label="Yearly step-up" suffix=" %" value={s} onChange={setS} min={0} max={25} />
        <button type="button" className="btn" onClick={() => { setM(5000); setR(12); setY(10); setS(0); }}>Reset</button>
      </form>
      <Result label="Final value" big={inr(out.value)} note={`after ${y || 0} years`} side={out.value ? <Donut share={Math.max(0, (out.returns / out.value) * 100)} label="Returns" /> : null}>
        <KV dot="" k="Invested" v={inr(out.invested)} /><KV dot="two" k="Estimated returns" v={inr(out.returns)} />
        <div className="chart-bars" role="img" aria-label="Value by year">{out.rows.map((x) => <i key={x.year} style={{ height: `${(x.value / max) * 100}%` }} title={`Year ${x.year}: ${inr(x.value)}`} />)}</div>
        <CopyButton text={`SIP value ${inr(out.value)}, invested ${inr(out.invested)}`} />
      </Result>
    </section>
  );
}
