'use client';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { Dropzone, download } from '../shared/fields';
import { readImage, toTarget } from '../shared/image';
import { kb } from '@/lib/format';

export type Preset = { id: number; name: string; width: number; height: number; max_kb: number };
export default function PhotoSignatureTool({ presets }: { presets: Preset[] }) {
  const first = presets[0] ?? { width: 200, height: 230, max_kb: 50 };
  const [size, setSize] = useState({ w: first.width, h: first.height, kb: first.max_kb });
  const [file, setFile] = useState<File | null>(null), [error, setError] = useState(''), [done, setDone] = useState('');
  async function go() {
    if (!file) return;
    setError(''); setDone('');
    if (!(size.w > 0 && size.h > 0 && size.w <= 4000 && size.h <= 4000 && size.kb >= 5)) return setError('Enter pixels from 1 to 4000 and at least 5 KB.');
    try {
      const out = await toTarget(await readImage(file), size.kb * 1024, { w: size.w, h: size.h });
      download(out.blob, `form-${size.w}x${size.h}.jpg`); setDone(`Downloaded ${size.w} × ${size.h}, ${kb(out.blob.size)}`);
    } catch (e) { setError((e as Error).message); }
  }
  const field = (key: 'w' | 'h' | 'kb', label: string) => (
    <div className="field"><label htmlFor={key}>{label}</label><input id={key} className="input" type="number" min={1} value={size[key] || ''} onChange={(e) => setSize({ ...size, [key]: Number(e.target.value) })} /></div>
  );
  return (
    <section className="card lg section narrow">
      <Dropzone accept="image/jpeg,image/png,image/webp" onFiles={([f]) => { setFile(f ?? null); setDone(''); }} title="Drop a photo or signature" hint="or browse, JPG PNG WebP" />
      {file && <div className="filerow"><span className="iconwell"><Icon name="image" /></span><span className="grow"><b>{file.name}</b><br /><span className="small muted">{kb(file.size)}</span></span></div>}
      <div className="chips" style={{ margin: '12px 0' }}>{presets.map((p) => <button type="button" key={p.id} className="chip" aria-pressed={size.w === p.width && size.h === p.height && size.kb === p.max_kb} onClick={() => setSize({ w: p.width, h: p.height, kb: p.max_kb })}>{p.name}</button>)}</div>
      <div className="pair">{field('w', 'Width (px)')}{field('h', 'Height (px)')}</div>
      {field('kb', 'Maximum size (KB)')}
      {error && <p className="error" role="alert">{error}</p>}{done && <p className="success" role="status">{done}</p>}
      <div className="actions"><button className="btn primary" disabled={!file} onClick={go}><Icon name="download" /> Download</button><button className="btn" onClick={() => { setFile(null); setDone(''); setError(''); setSize({ w: first.width, h: first.height, kb: first.max_kb }); }}>Reset</button></div>
      <p className="small muted">Your file never leaves your device.</p>
    </section>
  );
}
