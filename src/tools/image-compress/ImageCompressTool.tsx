'use client';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { Dropzone, download, Range } from '../shared/fields';
import { readImage, toTarget } from '../shared/image';
import { kb } from '@/lib/format';

export default function ImageCompressTool() {
  const [file, setFile] = useState<File | null>(null), [target, setTarget] = useState(50), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const [out, setOut] = useState<{ blob: Blob; w: number; h: number } | null>(null);
  async function go() {
    if (!file) return;
    if (!(target >= 5)) return setError('Target must be 5 KB or more.');
    setBusy(true); setError(''); setOut(null);
    try { setOut(await toTarget(await readImage(file), target * 1024)); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }
  return (
    <section className="card lg section narrow">
      <Dropzone accept="image/jpeg,image/png,image/webp" onFiles={([f]) => { setFile(f ?? null); setOut(null); setError(''); }} title="Drop an image here" hint="or browse, JPG PNG WebP" />
      {file && <div className="filerow"><span className="iconwell"><Icon name="image" /></span><span className="grow"><b>{file.name}</b><br /><span className="small muted">{kb(file.size)}</span></span></div>}
      <Range id="t" label="Target size" suffix=" KB" value={target} onChange={(v) => { setTarget(v); setOut(null); }} min={5} max={1000} step={5} />
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button className="btn primary" disabled={!file || busy} onClick={go}><Icon name="bolt" /> {busy ? 'Working...' : 'Compress'}</button>
        <button className="btn" onClick={() => { setFile(null); setOut(null); setTarget(50); setError(''); }}>Reset</button>
      </div>
      {out && file && (
        <div className="well actions section" aria-live="polite">
          <span className="chip">{kb(file.size)}</span> to <span className="chip">{kb(out.blob.size)}</span><span className="small muted">{out.w} × {out.h} JPG</span>
          <button className="btn primary" onClick={() => download(out.blob, file.name.replace(/(\.\w+)?$/, '-compressed.jpg'))}><Icon name="download" /> Download</button>
        </div>
      )}
      <p className="small muted">Your file never leaves your device.</p>
    </section>
  );
}
