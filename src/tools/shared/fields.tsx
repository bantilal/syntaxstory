'use client';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';

export function Range({ id, label, value, onChange, min, max, step = 1, prefix = '', suffix = '', head }: { id: string; label: string; value: number; onChange: (n: number) => void; min: number; max: number; step?: number; prefix?: string; suffix?: string; head?: React.ReactNode }) {
  // Shows "Rs 5,00,000" or "8.5 %" and switches to the plain number while typing.
  const [draft, setDraft] = useState<string | null>(null);
  const fill = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) || 0;
  const shown = draft ?? (Number.isNaN(value) ? '' : prefix + value.toLocaleString('en-IN', { maximumFractionDigits: 2 }) + suffix);
  return (
    <div className="field">
      <div className="range-head"><label htmlFor={id}>{label}</label>
        {head ?? <input id={id} className="input nums" inputMode="decimal" value={shown}
          onFocus={() => setDraft(Number.isNaN(value) ? '' : String(value))} onBlur={() => setDraft(null)}
          onChange={(e) => { const t = e.target.value.replace(/[^0-9.]/g, ''); setDraft(t); onChange(t === '' ? NaN : Number(t)); }} />}</div>
      <input id={head ? id : undefined} type="range" className="slider" aria-label={`${label} slider`} min={min} max={max} step={step} value={value || min} style={{ '--fill': `${fill.toFixed(2)}%` } as React.CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />
      {!(value >= min) && <span className="error">Enter a number of {min} or more.</span>}
    </div>
  );
}
export function Tabs<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return <div className="tabs" role="group">{options.map(([v, l]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{l}</button>)}</div>;
}
export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className="btn" onClick={async () => { await navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}><Icon name={done ? 'check' : 'copy'} /> {done ? 'Copied' : 'Copy'}</button>;
}
export function Result({ label, big, note, side, children }: { label: string; big: string; note?: string; side?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="well result" aria-live="polite">
      <div className="kv"><div><div className="label">{label.toUpperCase()}</div><div className="big nums">{big}</div>{note && <div className="small muted">{note}</div>}</div>{side}</div>
      {children}
    </div>
  );
}
export const KV = ({ k, v, dot }: { k: string; v: string; dot?: string }) => <div className="kv"><span>{dot !== undefined && <span className={`dot ${dot}`} />}{k}</span><b>{v}</b></div>;
export const Donut = ({ share, label }: { share: number; label: string }) => (
  <div className="donut" style={{ background: `conic-gradient(var(--accent) 0% ${(100 - share).toFixed(1)}%, var(--accent-2) ${(100 - share).toFixed(1)}% 100%)` }}><span>{label}<br /><b>{Math.round(share)}%</b></span></div>
);
export function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function Dropzone({ accept, multiple, onFiles, title, hint }: { accept: string; multiple?: boolean; onFiles: (f: File[]) => void; title: string; hint: string }) {
  const [over, setOver] = useState(false);
  return (
    <label className={`dropzone ${over ? 'over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFiles([...e.dataTransfer.files]); }}>
      <Icon name="upload" size={24} /><b>{title}</b><span className="small muted">{hint}</span>
      <input type="file" className="sr-only" accept={accept} multiple={multiple} onChange={(e) => { onFiles([...(e.target.files || [])]); e.target.value = ''; }} />
    </label>
  );
}
