'use client';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { CopyButton } from '../shared/fields';
import { count } from './calc';

export default function WordCounterTool() {
  const [text, setText] = useState('');
  const c = count(text);
  return (
    <section className="card lg section">
      <div className="field"><label htmlFor="t">Your text</label><textarea id="t" className="input" style={{ minHeight: 220 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste text here" /></div>
      <div className="chips nums" aria-live="polite">
        <span className="chip">{c.words} words</span><span className="chip">{c.characters} chars</span><span className="chip">{c.noSpaces} without spaces</span><span className="chip">{c.sentences} sentences</span><span className="chip">{c.minutes} min read</span>
      </div>
      <div className="actions" style={{ marginTop: 16 }}><CopyButton text={text} /><button type="button" className="btn" onClick={() => setText('')}><Icon name="x" /> Clear</button></div>
    </section>
  );
}
