'use client';
import { useRef, useState } from 'react';
import Icon from '../ui/Icon';

export function RichEditor({ name, value, onChange, rows = 18 }: { name: string; value: string; onChange: (v: string) => void; rows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const wrap = (before: string, after = '') => {
    const el = ref.current!, s = el.selectionStart, e = el.selectionEnd;
    onChange(value.slice(0, s) + before + value.slice(s, e) + after + value.slice(e));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + before.length, e + before.length); });
  };
  return (
    <>
      <div className="editor-bar">
        <button type="button" aria-label="Bold" onClick={() => wrap('**', '**')}>B</button>
        <button type="button" aria-label="Italic" onClick={() => wrap('*', '*')}><i>I</i></button>
        <button type="button" aria-label="Heading" onClick={() => wrap('\n## ')}>H2</button>
        <button type="button" aria-label="Link" onClick={() => wrap('[', '](/finance/emi-calculator/)')}><Icon name="link" size={15} /></button>
        <button type="button" aria-label="Image" onClick={() => wrap('![describe the image](/media/1/)')}><Icon name="image" size={15} /></button>
        <span className="small muted" style={{ marginLeft: 'auto', alignSelf: 'center' }}>Markdown</span>
      </div>
      <textarea ref={ref} name={name} className="input" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} aria-label="Guide text" />
    </>
  );
}
export function FaqEditor({ initial }: { initial: { question: string; answer: string }[] }) {
  const [rows, setRows] = useState(() => initial.map((f, i) => ({ ...f, key: i })));
  return (
    <div className="list">
      {rows.map((r) => (
        <div key={r.key} className="well">
          <div className="field"><input className="input" name="faq_q" defaultValue={r.question} placeholder="Question" aria-label="Question" /></div>
          <textarea className="input" name="faq_a" defaultValue={r.answer} placeholder="Answer" aria-label="Answer" />
          <button type="button" className="btn sm danger" onClick={() => setRows(rows.filter((x) => x.key !== r.key))}><Icon name="trash" size={14} /> Remove</button>
        </div>
      ))}
      <button type="button" className="btn" onClick={() => setRows([...rows, { question: '', answer: '', key: Date.now() }])}><Icon name="plus" /> Add question</button>
    </div>
  );
}
