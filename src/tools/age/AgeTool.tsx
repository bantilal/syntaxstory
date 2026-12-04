'use client';
import { useEffect, useState } from 'react';
import { CopyButton, KV, Result } from '../shared/fields';
import { age } from './calc';
import { num } from '@/lib/format';

export default function AgeTool() {
  const [dob, setDob] = useState(''), [on, setOn] = useState(''), [today, setToday] = useState('');
  useEffect(() => { const t = new Date().toLocaleDateString('en-CA'); setToday(t); setOn(t); }, []);
  const out = dob && on ? age(dob, on) : null;
  const text = out ? `${out.years} years ${out.months} months ${out.days} days` : '-';
  return (
    <section className="card lg tool-panel">
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="field"><label htmlFor="d">Date of birth</label><input id="d" className="input" type="date" value={dob} onChange={(e) => setDob(e.target.value)} /></div>
        <div className="field"><label htmlFor="o">As on</label><input id="o" className="input" type="date" value={on} onChange={(e) => setOn(e.target.value)} /></div>
        {dob && on && !out && <p className="error">Date of birth must be before the "As on" date.</p>}
        <button type="button" className="btn" onClick={() => { setDob(''); setOn(today); }}>Reset</button>
      </form>
      <Result label="Your age" big={out ? `${out.years} years` : '-'} note={out ? text : 'Enter your date of birth'}>
        {out && <><KV k="Total days" v={num(out.totalDays)} /><KV k="Next birthday" v={out.nextBirthdayIn === 0 ? 'Today' : `in ${out.nextBirthdayIn} days`} /><CopyButton text={text} /></>}
      </Result>
    </section>
  );
}
