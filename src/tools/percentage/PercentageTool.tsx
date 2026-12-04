'use client';
import { useState } from 'react';
import { CopyButton, KV, Result, Tabs } from '../shared/fields';
import { percentage, type Mode } from './calc';
import { num } from '@/lib/format';

const LABELS: Record<Mode, [string, string]> = { of: ['Percent (X)', 'Of number (Y)'], is: ['Number (X)', 'Total (Y)'], change: ['From (X)', 'To (Y)'] };
export default function PercentageTool() {
  const [mode, setMode] = useState<Mode>('of'), [x, setX] = useState('10'), [y, setY] = useState('200');
  const out = x !== '' && y !== '' ? percentage(Number(x), Number(y), mode) : null;
  const big = out ? num(out.value) + (mode === 'of' ? '' : '%') : '-';
  return (
    <section className="card lg tool-panel">
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="field"><div><Tabs value={mode} onChange={setMode} options={[['of', 'X% of Y'], ['is', 'X is what % of Y'], ['change', 'Change %']]} /></div></div>
        <div className="field"><label htmlFor="x">{LABELS[mode][0]}</label><input id="x" className="input" type="number" step="any" value={x} onChange={(e) => setX(e.target.value)} /></div>
        <div className="field"><label htmlFor="y">{LABELS[mode][1]}</label><input id="y" className="input" type="number" step="any" value={y} onChange={(e) => setY(e.target.value)} /></div>
        {!out && <p className="error">Enter two numbers. The divisor cannot be zero.</p>}
        <button type="button" className="btn" onClick={() => { setMode('of'); setX('10'); setY('200'); }}>Reset</button>
      </form>
      <Result label="Result" big={big}>{out && <><KV k="Steps" v={`${out.steps} = ${big}`} /><CopyButton text={big} /></>}</Result>
    </section>
  );
}
