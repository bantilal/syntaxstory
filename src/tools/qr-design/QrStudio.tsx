'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { Tabs, download } from '../shared/fields';
import { decodeImage } from '../shared/image';
import { cleanDesign, DEFAULT_DESIGN, FONTS, LAYOUTS, TEMPLATES, type Design } from '@/lib/link-hub-core';
import { drawDesign, pxSize, type Matrix } from './draw';

const PRESETS: [string, Partial<Design>][] = [
  ['Ocean', { bg: '#0B3C5D', accent: '#F4B942', text: '#FFFFFF' }], ['Forest', { bg: '#14452F', accent: '#F2C94C', text: '#FFFFFF' }], ['Berry', { bg: '#5B1E54', accent: '#FFB4A2', text: '#FFFFFF' }],
  ['Slate', { bg: '#1F2937', accent: '#34D399', text: '#F9FAFB' }], ['Ruby', { bg: '#7A1230', accent: '#FFD27D', text: '#FFFFFF' }], ['Midnight', { bg: '#101840', accent: '#7DD3FC', text: '#FFFFFF' }],
  ['Sunrise', { bg: '#FFF1DC', accent: '#E4572E', text: '#2B2118' }], ['Sky', { bg: '#E6F1FF', accent: '#1F6FEB', text: '#12263F' }], ['Mint', { bg: '#E5F7EF', accent: '#12805C', text: '#10281F' }], ['Paper', { bg: '#FAFAF7', accent: '#111827', text: '#1F2937' }],
];
type Out = 'png' | 'jpg' | 'webp' | 'pdf';
type Tab = 'template' | 'text' | 'colour' | 'photo';
const THUMB = 150;

/** One small live preview of a layout, drawn with the person's own text, colours and picture. */
function Thumb({ layout, d, matrix, img, on, pick }: { layout: string; d: Design; matrix: Matrix | null; img: ImageBitmap | null; on: boolean; pick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c || !matrix) return;
    const f = pxSize(d.template), k = THUMB / Math.max(f.w, f.h) * Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.max(40, Math.round(f.w * k)); c.height = Math.max(40, Math.round(f.h * k));
    drawDesign(c.getContext('2d')!, c.width, c.height, { ...d, layout }, matrix, img);
  }, [layout, d, matrix, img]);
  return (
    <button type="button" className="layout-card" aria-pressed={on} onClick={pick}>
      <span className="layout-thumb"><canvas ref={ref} aria-hidden="true" /></span>
      <b>{LAYOUTS[layout].label}</b><span className="small muted">{LAYOUTS[layout].note}</span>
    </button>
  );
}

/** Template studio: pick a layout, edit text, colours and picture, see the print file live, download it. */
export default function QrStudio({ url, initial, onChange, demo = false }: { url: string; initial?: Design; onChange?: (d: Design) => void; demo?: boolean }) {
  const [d, setD] = useState<Design>(() => cleanDesign(initial ?? DEFAULT_DESIGN)), [img, setImg] = useState<ImageBitmap | null>(null), [matrix, setMatrix] = useState<Matrix | null>(null);
  const [tab, setTab] = useState<Tab>('template'), [out, setOut] = useState<Out>('png'), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null), first = useRef(true);
  // Raw text is kept while typing, so spaces work. Only the saved copy is cleaned.
  const set = (p: Partial<Design>) => setD((x) => ({ ...x, ...p }));
  const t = TEMPLATES[d.template];

  useEffect(() => { // save quietly after the person stops changing things
    if (first.current) { first.current = false; return; }
    if (!onChange) return;
    const id = setTimeout(() => onChange(cleanDesign(d)), 700);
    return () => clearTimeout(id);
  }, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let live = true;
    import('qrcode').then(({ default: Q }) => { const q = Q.create(url, { errorCorrectionLevel: 'Q' }); if (live) { setMatrix({ size: q.modules.size, get: (r, c) => q.modules.get(r, c) as number }); setError(''); } }).catch(() => setError('This link is too long for a QR code.'));
    return () => { live = false; };
  }, [url]);
  useEffect(() => {
    const c = canvas.current; if (!c || !matrix) return;
    const full = pxSize(d.template), k = Math.min(1, 760 / Math.max(full.w, full.h)) * Math.min(2, window.devicePixelRatio || 1);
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
    if (!matrix || demo) return; setBusy(true); setError('');
    try {
      const { w, h } = pxSize(d.template), c = document.createElement('canvas'); c.width = w; c.height = h;
      drawDesign(c.getContext('2d')!, w, h, d, matrix, img);
      const name = `qr-${d.layout}-${d.template}`, blob = (type: string) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('This size is too large for your device. Choose a smaller size.'))), type, 0.95));
      if (out === 'pdf') {
        const { PDFDocument } = await import('pdf-lib'), pdf = await PDFDocument.create(), pt = 72 / 25.4;
        const page = pdf.addPage([t.w * pt, t.h * pt]), png = await pdf.embedPng(new Uint8Array(await (await blob('image/png')).arrayBuffer()));
        page.drawImage(png, { x: 0, y: 0, width: t.w * pt, height: t.h * pt });
        download(new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' }), `${name}.pdf`);
      } else download(await blob(out === 'png' ? 'image/png' : out === 'jpg' ? 'image/jpeg' : 'image/webp'), `${name}.${out}`);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }
  const text = (id: string, label: string, key: 'headline' | 'sub' | 'shop' | 'cta', max: number, hint?: string) => (
    <div className="field"><label htmlFor={id}>{label}</label><input id={id} className="input" maxLength={max} value={d[key]} onChange={(e) => set({ [key]: e.target.value })} />{hint && <span className="small muted">{hint}</span>}</div>
  );
  return (
    <div className="studio">
      <div className="studio-controls">
        <Tabs value={tab} onChange={setTab} options={[['template', 'Template'], ['text', 'Text'], ['colour', 'Colours'], ['photo', 'Photo']]} />
        <div style={{ marginTop: 16 }}>
          {tab === 'template' && (
            <>
              <div className="field"><span className="label">Print size</span>
                <div className="chips">{Object.entries(TEMPLATES).map(([k, v]) => <button type="button" key={k} className="chip" aria-pressed={d.template === k} onClick={() => set({ template: k })}>{v.label}<span className="muted small"> {v.mm}</span></button>)}</div></div>
              <div className="field"><span className="label">Choose a template</span>
                <div className="layout-grid">{Object.keys(LAYOUTS).map((k) => <Thumb key={k} layout={k} d={d} matrix={matrix} img={img} on={d.layout === k} pick={() => set({ layout: k })} />)}</div></div>
            </>
          )}
          {tab === 'text' && (
            <>
              {text('st-shop', 'Shop or brand name', 'shop', 50)}
              {text('st-h', 'Big heading', 'headline', 60, 'Short works best, for example "Scan to order".')}
              {text('st-s', 'Small line', 'sub', 90)}
              {text('st-c', 'Text near the QR', 'cta', 40, 'Leave empty to hide it.')}
              <div className="field"><span className="label">Lettering</span><Tabs value={d.font} onChange={(v) => set({ font: v })} options={Object.entries(FONTS) as [string, string][]} /></div>
            </>
          )}
          {tab === 'colour' && (
            <div className="field"><span className="label">Colour sets</span>
              <div className="chips">{PRESETS.map(([n, p]) => <button type="button" key={n} className="chip" aria-pressed={d.bg === p.bg && d.accent === p.accent} onClick={() => set(p)}><span className="dot" style={{ background: p.bg, boxShadow: `inset -6px 0 0 ${p.accent}`, marginRight: 6 }} />{n}</button>)}</div>
              <div className="pair" style={{ marginTop: 12 }}>
                {(['bg', 'accent', 'text'] as const).map((k) => <div key={k} className="field"><label htmlFor={`sc-${k}`}>{k === 'bg' ? 'Background' : k === 'accent' ? 'Accent' : 'Text'}</label><input id={`sc-${k}`} type="color" className="input" value={d[k]} onChange={(e) => set({ [k]: e.target.value })} /></div>)}
                <div className="field"><span className="label">QR style</span><Tabs value={d.style} onChange={(v) => set({ style: v })} options={[['square', 'Square'], ['dots', 'Dots']]} /></div>
              </div>
              <p className="small muted">Keep the QR dark on a white card and the text easy to read. The QR card is always white, so scanning stays reliable.</p>
            </div>
          )}
          {tab === 'photo' && (
            <div className="field"><span className="label">Your shop or product picture</span>
              <label className="btn" style={{ cursor: 'pointer' }}><Icon name="upload" size={16} /> {img ? 'Change picture' : 'Add picture'}<input type="file" className="sr-only" accept="image/*" onChange={(e) => { pick([...(e.target.files || [])]); e.target.value = ''; }} /></label>
              {img && <button type="button" className="btn sm" style={{ marginLeft: 8 }} onClick={() => setImg(null)}>Remove</button>}
              <p className="small muted">JPG, PNG, WebP, GIF, BMP and more. The picture stays on your device and is never uploaded.</p>
            </div>
          )}
        </div>
        <button type="button" className="btn sm" style={{ marginTop: 8 }} onClick={() => { setD({ ...DEFAULT_DESIGN, template: d.template }); setImg(null); }}>Start over</button>
      </div>
      <div className="studio-preview">
        <div className="paper"><canvas ref={canvas} className="studio-canvas" aria-label="Live preview of your design" /></div>
        <p className="small muted" style={{ textAlign: 'center' }}>{t.label}, {t.mm}. Print file {pxSize(d.template).w} × {pxSize(d.template).h} px.</p>
        {demo && <p className="small" style={{ textAlign: 'center' }}>This is a sample QR. Paste your link above to make the real one and unlock the download.</p>}
        <div className="field"><span className="label">Download as</span><Tabs value={out} onChange={setOut} options={[['png', 'PNG'], ['jpg', 'JPG'], ['webp', 'WebP'], ['pdf', 'PDF']]} /></div>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="button" className="btn primary" disabled={!matrix || busy || demo} onClick={save}><Icon name="download" size={16} /> {busy ? 'Preparing...' : `Download ${out.toUpperCase()}`}</button>
        <p className="small muted" style={{ textAlign: 'center' }}>Take the PDF to any print shop. Test-scan the print before ordering many.</p>
      </div>
    </div>
  );
}
