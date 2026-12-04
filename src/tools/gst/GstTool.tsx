'use client';
import { useState } from 'react';
import { CopyButton, KV, Result, Tabs } from '../shared/fields';
import { gst } from './calc';
import { inr, num } from '@/lib/format';

export default function GstTool() {
  const [amount, setAmount] = useState('1000'), [rate, setRate] = useState('18'), [mode, setMode] = useState<'add' | 'remove'>('add');
  const a = Number(amount), r = Number(rate), valid = a >= 0 && r >= 0 && amount !== '' && rate !== '';
  const out = gst(valid ? a : 0, valid ? r : 0, mode);
  const money = (n: number) => 'Rs ' + num(n);
  return (
    <section className="card lg tool-panel">
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="field"><Tabs value={mode} onChange={setMode} options={[['add', 'Add GST'], ['remove', 'Remove GST']]} /></div>
        <div className="field"><label htmlFor="a">Amount (Rs)</label><input id="a" className="input" type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
        <div className="field"><span className="label">GST rate</span><div className="chips">{['5', '12', '18', '28'].map((x) => <button type="button" key={x} className="chip" aria-pressed={rate === x} onClick={() => setRate(x)}>{x}%</button>)}</div></div>
        <div className="field"><label htmlFor="c">Custom rate (%)</label><input id="c" className="input" type="number" min="0" step="any" value={rate} onChange={(e) => setRate(e.target.value)} /></div>
        {!valid && <p className="error">Enter an amount and rate of 0 or more.</p>}
        <button type="button" className="btn" onClick={() => { setAmount('1000'); setRate('18'); setMode('add'); }}>Reset</button>
      </form>
      <Result label={mode === 'add' ? 'Total with GST' : 'Amount without GST'} big={money(mode === 'add' ? out.total : out.net)}>
        <KV k="Net amount" v={money(out.net)} /><KV k="GST" v={money(out.tax)} /><KV k="CGST" v={money(out.cgst)} /><KV k="SGST" v={money(out.sgst)} /><KV k="Total" v={money(out.total)} />
        <CopyButton text={`Net ${inr(out.net)}, GST ${money(out.tax)}, total ${money(out.total)}`} />
      </Result>
    </section>
  );
}
