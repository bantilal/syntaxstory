'use client';
import { useState } from 'react';
import { CopyButton, Donut, KV, Range, Result, Tabs } from '../shared/fields';
import { fd } from './calc';
import { inr } from '@/lib/format';

export default function FdTool() {
  const [p, setP] = useState(100000), [r, setR] = useState(7), [y, setY] = useState(3);
  const [n, setN] = useState<'12' | '4' | '1'>('4');
  const out = fd(p || 0, r || 0, y || 0, Number(n));
  return (
    <section className="card lg tool-panel">
      <form onSubmit={(e) => e.preventDefault()}>
        <Range id="p" label="Deposit" prefix="Rs " value={p} onChange={setP} min={1000} max={5000000} step={1000} />
        <Range id="r" label="Interest rate (per year)" suffix=" %" value={r} onChange={setR} min={0} max={15} step={0.1} />
        <Range id="y" label="Years" value={y} onChange={setY} min={0.25} max={20} step={0.25} />
        <div className="field"><span className="label">Compounding</span><div><Tabs value={n} onChange={setN} options={[['12', 'Monthly'], ['4', 'Quarterly'], ['1', 'Yearly']]} /></div></div>
        <button type="button" className="btn" onClick={() => { setP(100000); setR(7); setY(3); setN('4'); }}>Reset</button>
      </form>
      <Result label="Maturity value" big={inr(out.maturity)} side={out.maturity ? <Donut share={(out.interest / out.maturity) * 100} label="Interest" /> : null}>
        <KV dot="" k="Deposit" v={inr(p || 0)} /><KV dot="two" k="Interest" v={inr(out.interest)} />
        <CopyButton text={`FD maturity ${inr(out.maturity)}, interest ${inr(out.interest)}`} />
      </Result>
    </section>
  );
}
