'use client';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import Badge from '@/components/ui/Badge';
import { Dropzone, download } from '../shared/fields';
import { readImage, render } from '../shared/image';
import { keepRatio } from './resize';
import { kb } from '@/lib/format';

export default function ImageResizeTool() {
  const [file, setFile] = useState<File | null>(null), [img, setImg] = useState<ImageBitmap | null>(null);
  const [w, setW] = useState(0), [h, setH] = useState(0), [lock, setLock] = useState(true), [error, setError] = useState('');
  async function pick([f]: File[]) {
    if (!f) return;
    try { const i = await readImage(f); setFile(f); setImg(i); setW(i.width); setH(i.height); setError(''); }
    catch (e) { setError((e as Error).message); }
  }
  const width = (v: number) => { setW(v); if (lock && img && v > 0) setH(keepRatio(v, img.width, img.height)); };
  const height = (v: number) => { setH(v); if (lock && img && v > 0) setW(keepRatio(v, img.height, img.width)); };
  const percent = (p: number) => { if (img) { setW(Math.round((img.width * p) / 100)); setH(Math.round((img.height * p) / 100)); } };
  async function go() {
    if (!img || !file) return;
    if (!(w > 0 && h > 0 && w <= 10000 && h <= 10000)) return setError('Width and height must be 1 to 10000.');
    const blob = await render(img, w, h, file.type);
    download(blob, file.name.replace(/(\.\w+)?$/, `-${w}x${h}.${file.type.split('/')[1].replace('jpeg', 'jpg')}`));
  }
  return (
    <section className="card lg section narrow">
      <Dropzone accept="image/jpeg,image/png,image/webp" onFiles={pick} title="Drop an image here" hint="or browse, JPG PNG WebP" />
      {file && img && <div className="filerow"><span className="iconwell"><Icon name="image" /></span><span className="grow"><b>{file.name}</b><br /><span className="small muted">{kb(file.size)}, {img.width} × {img.height}</span></span><Badge tone="ok">Ready</Badge></div>}
      <div className="pair">
        <div className="field"><label htmlFor="w">Width</label><input id="w" className="input" type="number" min={1} value={w || ''} onChange={(e) => width(Number(e.target.value))} /></div>
        <div className="field"><label htmlFor="h">Height</label><input id="h" className="input" type="number" min={1} value={h || ''} onChange={(e) => height(Number(e.target.value))} /></div>
      </div>
      <div className="chips">
        <button type="button" className="chip" aria-pressed={lock} onClick={() => setLock(!lock)}><Icon name="link" size={14} /> Keep ratio</button>
        {[25, 50, 75].map((p) => <button type="button" key={p} className="chip" onClick={() => percent(p)}>{p}%</button>)}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions" style={{ marginTop: 16 }}>
        <button className="btn primary" disabled={!img} onClick={go}><Icon name="download" /> Download</button>
        <button className="btn" onClick={() => { setFile(null); setImg(null); setW(0); setH(0); setError(''); }}>Reset</button>
      </div>
      <p className="small muted">Your file never leaves your device.</p>
    </section>
  );
}
