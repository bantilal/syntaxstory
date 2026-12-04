'use client';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { CopyButton, Donut, download, KV, Range, Result, Tabs } from '../shared/fields';
import { emi, schedule } from './calc';
import { inr } from '@/lib/format';

export default function EmiTool() {
  const [p, setP] = useState(500000), [rate, setRate] = useState(8.5), [tenure, setTenure] = useState(5);
  const [unit, setUnit] = useState<'years' | 'months'>('years');
  const months = Math.round(unit === 'years' ? tenure * 12 : tenure) || 0;
  const pay = emi(p, rate, months), total = pay * months, interest = total ? total - p : 0;
  const csv = () => download(new Blob(['Month,Interest,Principal,Balance\n' + schedule(p, rate, months).map((r) => [r.month, r.interest.toFixed(2), r.principal.toFixed(2), r.balance.toFixed(2)].join(',')).join('\n')], { type: 'text/csv' }), 'emi-schedule.csv');
  const switchUnit = (u: 'years' | 'months') => { if (u !== unit) { setTenure(u === 'months' ? Math.round(tenure * 12) : Math.round((tenure / 12) * 10) / 10); setUnit(u); } };
  return (
    <section className="card lg tool-panel">
      <form onSubmit={(e) => e.preventDefault()}>
        <Range id="p" label="Loan amount" prefix="Rs " value={p} onChange={setP} min={1000} max={5000000} step={10000} />
        <Range id="r" label="Interest rate (per year)" suffix=" %" value={rate} onChange={setRate} min={0} max={30} step={0.1} />
        <Range id="t" label="Tenure" head={<Tabs value={unit} onChange={switchUnit} options={[['years', 'Years'], ['months', 'Months']]} />} value={tenure} onChange={setTenure} min={1} max={unit === 'years' ? 30 : 360} />
        <p className="small muted">{unit === 'years' ? `${tenure || 0} years (${months} months)` : `${months} months`}</p>
        <div className="actions">
          <button className="btn primary"><Icon name="calculator" /> Calculate</button>
          <button type="button" className="btn" onClick={() => { setP(500000); setRate(8.5); setTenure(5); setUnit('years'); }}>Reset</button>
        </div>
      </form>
      <Result label="Monthly EMI" big={pay ? inr(pay) : '-'} note={`for ${months} months`} side={pay ? <Donut share={(interest / total) * 100} label="Interest" /> : null}>
        <KV dot="" k="Principal" v={inr(p || 0)} /><KV dot="two" k="Total interest" v={inr(interest)} /><KV dot="three" k="Total payment" v={inr(total || 0)} />
        <div className="actions"><CopyButton text={`Monthly EMI ${inr(pay)}, total interest ${inr(interest)}, total payment ${inr(total)}`} /><button type="button" className="btn" onClick={csv} disabled={!pay}><Icon name="download" /> Schedule CSV</button></div>
      </Result>
    </section>
  );
}
