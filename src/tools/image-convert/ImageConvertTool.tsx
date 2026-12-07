'use client';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { Dropzone, download, Range, Tabs } from '../shared/fields';
import { decodeImage, encodeImage, FORMATS, type Format } from '../shared/image';
import { kb } from '@/lib/format';

type Row = { id: number; name: string; before: number; blob?: Blob; error?: string; w?: number; h?: number };
let seq = 1;
const outName = (name: string, f: Format) => name.replace(/\.[^.]+$/, '') + '.' + FORMATS[f].ext;

/** Converts pictures between JPG, PNG, WebP and BMP in the browser. */
export default function ImageConvertTool({ to = 'png', from = '' }: { to?: Format; from?: string }) {
  const [format, setFormat] = useState<Format>(to), [quality, setQuality] = useState(90), [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const accept = from ? `image/${from === 'jpg' ? 'jpeg' : from}` : 'image/*';
  async function convert(files: File[]) {
    setBusy(true);
    for (const f of files.slice(0, 30)) {
      const row: Row = { id: seq++, name: f.name, before: f.size };
      try {
        const img = await decodeImage(f);
        row.blob = await encodeImage(img, format, quality / 100); row.w = img.width; row.h = img.height;
      } catch (e) { row.error = (e as Error).message; }
      setRows((r) => [...r, row]);
    }
    setBusy(false);
  }
  const done = rows.filter((r) => r.blob);
  return (
    <section className="card lg section narrow">
      <div className="field"><span className="label">Convert to</span><Tabs<Format> value={format} onChange={(v) => { setFormat(v); setRows([]); }} options={(Object.keys(FORMATS) as Format[]).map((k) => [k, FORMATS[k].label])} /></div>
      {FORMATS[format].lossy && <Range id="q" label="Quality" suffix=" %" value={quality} onChange={(v) => setQuality(v)} min={40} max={100} step={5} />}
      <Dropzone accept={accept} multiple onFiles={convert} title={from ? `Drop ${from.toUpperCase()} files here` : 'Drop pictures here'} hint={`or browse. Converted to ${FORMATS[format].label} on your device`} />
      {busy && <p className="muted" aria-live="polite">Converting...</p>}
      {rows.length > 0 && (
        <ul className="well list" style={{ listStyle: 'none', padding: 12, margin: '16px 0 0' }}>
          {rows.map((r) => (
            <li key={r.id} className="filerow">
              <span className="iconwell"><Icon name="image" /></span>
              <span className="grow"><b>{r.name}</b><br />{r.blob ? <span className="small muted">{kb(r.before)} to {kb(r.blob.size)} {FORMATS[format].label}, {r.w} × {r.h}</span> : <span className="error">{r.error}</span>}</span>
              {r.blob && <button className="btn sm primary" onClick={() => download(r.blob!, outName(r.name, format))}><Icon name="download" size={14} /> Download</button>}
            </li>
          ))}
        </ul>
      )}
      <div className="actions" style={{ marginTop: 16 }}>
        {done.length > 1 && <button className="btn primary" onClick={() => done.forEach((r, i) => setTimeout(() => download(r.blob!, outName(r.name, format)), i * 250))}><Icon name="download" /> Download all ({done.length})</button>}
        {rows.length > 0 && <button className="btn" onClick={() => setRows([])}>Clear</button>}
      </div>
      <p className="small muted">Your pictures never leave your device. Up to 30 files at a time.</p>
    </section>
  );
}
