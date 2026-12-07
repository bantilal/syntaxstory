'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { Tabs, download } from '../shared/fields';
import { decodeImage } from '../shared/image';
import { cleanDesign, DEFAULT_DESIGN, TEMPLATES, type Design } from '@/lib/link-hub-core';
import { drawDesign, pxSize, type Matrix } from './draw';

const PRESETS: [string, Partial<Design>][] = [['Ocean', { bg: '#0B3C5D', accent: '#F4B942', text: '#FFFFFF' }], ['Forest', { bg: '#14452F', accent: '#F2C94C', text: '#FFFFFF' }], ['Berry', { bg: '#5B1E54', accent: '#FFB4A2', text: '#FFFFFF' }], ['Sunrise', { bg: '#FFF1DC', accent: '#E4572E', text: '#2B2118' }], ['Slate', { bg: '#1F2937', accent: '#34D399', text: '#F9FAFB' }]];
type Out = 'png' | 'jpg' | 'webp' | 'pdf';

/** Designs a printable QR poster, stand, card or banner from the person's shop details and picture. */
export default function QrDesigner({ url, initial, onChange }: { url: string; initial?: Design; onChange?: (d: Design) => void }) {
  const [d, setD] = useState<Design>(initial ?? DEFAULT_DESIGN), [img, setImg] = useState<ImageBitmap | null>(null), [matrix, setMatrix] = useState<Matrix | null>(null);
  const [out, setOut] = useState<Out>('png'), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const set = (p: Partial<Design>) => setD((x) => { const n = { ...x, ...p }; onChange?.(cleanDesign(n)); return n; });
  const t = TEMPLATES[d.template];

  useEffect(() => {
    let live = true;
    import('qrcode').then(({ default: Q }) => { const q = Q.create(url, { errorCorrectionLevel: 'Q' }); if (live) { setMatrix({ size: q.modules.size, get: (r, c) => q.modules.get(r, c) as number }); setError(''); } }).catch(() => setError('This link is too long for a QR code.'));
    return () => { live = false; };
  }, [url]);
  useEffect(() => {
    const c = canvas.current; if (!c || !matrix) return;
    const full = pxSize(d.template), k = Math.min(1, 640 / Math.max(full.w, full.h));
    c.width = Math.round(full.w * k); c.height = Math.round(full.h * k);
    drawDesign(c.getContext('2d')!, c.width, c.height, d, matrix, img);
  }, [d, matrix, img]);

  async function pick([f]: File[]) {
    if (!f) return; setError('');
    try {
      const b = await decodeImage(f), s = Math.min(1, 1800 / Math.max(b.width, b.height)), c = document.createElement('canvas');
      c.width = Math.round(b.width * s); c.height = Math.round(b.height * s); c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height);
      setImg(await createImageBitmap(c));
    } catch (e) { setError((e as Error).message); }
  }
  async function save() {
    if (!matrix) return; setBusy(true); setError('');
    try {
      const { w, h } = pxSize(d.template), c = document.createElement('canvas'); c.width = w; c.height = h;
      drawDesign(c.getContext('2d')!, w, h, d, matrix, img);
      const name = `qr-${d.template}`, blob = (type: string) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('This size is too large for your device. Choose a smaller size.'))), type, 0.95));
      if (out === 'pdf') {
        const { PDFDocument } = await import('pdf-lib'), pdf = await PDFDocument.create(), pt = 72 / 25.4;
        const page = pdf.addPage([t.w * pt, t.h * pt]), png = await pdf.embedPng(new Uint8Array(await (await blob('image/png')).arrayBuffer()));
        page.drawImage(png, { x: 0, y: 0, width: t.w * pt, height: t.h * pt });
        download(new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' }), `${name}.pdf`);
      } else download(await blob(out === 'png' ? 'image/png' : out === 'jpg' ? 'image/jpeg' : 'image/webp'), `${name}.${out}`);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }
  const text = (id: string, label: string, key: 'headline' | 'sub' | 'shop', max: number) => (
    <div className="field"><label htmlFor={id}>{label}</label><input id={id} className="input" maxLength={max} value={d[key]} onChange={(e) => set({ [key]: e.target.value })} /></div>
  );
  return (
    <div className="tool-panel" style={{ marginTop: 0 }}>
      <div>
        <div className="field"><label htmlFor="dz-t">Print size</label>
          <select id="dz-t" className="input" value={d.template} onChange={(e) => set({ template: e.target.value })}>{Object.entries(TEMPLATES).map(([k, v]) => <option key={k} value={k}>{v.label} ({v.mm})</option>)}</select></div>
        {text('dz-shop', 'Shop or brand name', 'shop', 50)}
        {text('dz-h', 'Big heading', 'headline', 60)}
        {text('dz-s', 'Small line', 'sub', 90)}
        <div className="field"><span className="label">Your shop or product picture</span>
          <label className="btn" style={{ cursor: 'pointer' }}><Icon name="upload" size={16} /> {img ? 'Change picture' : 'Add picture'}<input type="file" className="sr-only" accept="image/*" onChange={(e) => { pick([...(e.target.files || [])]); e.target.value = ''; }} /></label>
          {img && <button className="btn sm" style={{ marginLeft: 8 }} onClick={() => setImg(null)}>Remove</button>}
          <p className="small muted">JPG, PNG, WebP, GIF, BMP and more. The picture stays on your device.</p></div>
        <div className="field"><span className="label">Colours</span>
          <div className="chips">{PRESETS.map(([n, p]) => <button key={n} className="chip" aria-pressed={d.bg === p.bg} onClick={() => set(p)}><span className="dot" style={{ background: p.bg, marginRight: 6 }} />{n}</button>)}</div>
          <div className="pair" style={{ marginTop: 8 }}>
            {(['bg', 'accent', 'text'] as const).map((k) => <div key={k} className="field"><label htmlFor={`c-${k}`}>{k === 'bg' ? 'Background' : k === 'accent' ? 'Accent' : 'Text'}</label><input id={`c-${k}`} type="color" className="input" value={d[k]} onChange={(e) => set({ [k]: e.target.value })} /></div>)}
            <div className="field"><span className="label">QR style</span><Tabs value={d.style} onChange={(v) => set({ style: v })} options={[['square', 'Square'], ['dots', 'Dots']]} /></div>
          </div></div>
      </div>
      <div className="qr-out">
        <canvas ref={canvas} className="dz-canvas" aria-label="Preview of your design" />
        <p className="small muted" style={{ textAlign: 'center' }}>{t.label}, {t.mm}. Print file {pxSize(d.template).w} × {pxSize(d.template).h} px.</p>
        <div className="field"><span className="label">Download as</span><Tabs value={out} onChange={setOut} options={[['png', 'PNG'], ['jpg', 'JPG'], ['webp', 'WebP'], ['pdf', 'PDF']]} /></div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary" disabled={!matrix || busy} onClick={save}><Icon name="download" size={16} /> {busy ? 'Preparing...' : `Download ${out.toUpperCase()}`}</button>
        <p className="small muted" style={{ textAlign: 'center' }}>Take the PDF to any print shop. Test-scan the print before ordering many.</p>
      </div>
    </div>
  );
}
