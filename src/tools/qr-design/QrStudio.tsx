'use client';
// QR template studio. Three steps (design, details, optional style) on the left, and a live
// preview on the right where every part can be dragged and resized with a mouse, a finger or the keyboard.
// The picture stays on the device; only the design settings and a history entry (details, no picture) are saved.
import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { Tabs, download } from '../shared/fields';
import { decodeImage } from '../shared/image';
import { cleanDesign, DEFAULT_DESIGN, FONTS, LAYOUTS, READY, SCREEN, TEMPLATES, type Design, type Part, type TextField } from '@/lib/link-hub-core';
import { drawDesign, pxSize, type Box, type Matrix } from './draw';
import { keepInside } from '@/lib/drag';
import { saveHistory } from './history';

const PRESETS: [string, Partial<Design>][] = [
  ['Ocean', { bg: '#0B3C5D', accent: '#F4B942', text: '#FFFFFF' }], ['Forest', { bg: '#14452F', accent: '#F2C94C', text: '#FFFFFF' }], ['Berry', { bg: '#5B1E54', accent: '#FFB4A2', text: '#FFFFFF' }],
  ['Slate', { bg: '#1F2937', accent: '#34D399', text: '#F9FAFB' }], ['Ruby', { bg: '#7A1230', accent: '#FFD27D', text: '#FFFFFF' }], ['Midnight', { bg: '#101840', accent: '#7DD3FC', text: '#FFFFFF' }],
  ['Sunrise', { bg: '#FFF1DC', accent: '#E4572E', text: '#2B2118' }], ['Sky', { bg: '#E6F1FF', accent: '#1F6FEB', text: '#12263F' }], ['Mint', { bg: '#E5F7EF', accent: '#12805C', text: '#10281F' }], ['Paper', { bg: '#FAFAF7', accent: '#111827', text: '#1F2937' }],
];
const NAMES: Record<Box['key'], string> = { qr: 'QR code', headline: 'Big heading', sub: 'Small line', shop: 'Shop name', cta: 'Text near the QR', badge: 'Round badge', photo: 'Picture', tagline: 'Tagline', logo: 'Logo', contact: 'Website and phone', features: 'Feature band' };
/** Example text for the business designs, filled in only when the boxes are empty, so the preview looks complete. */
const SAMPLE: Partial<Design> = { tagline: 'Quality you can trust', website: 'yourwebsite.com', phone: '+91 98765 43210', features: 'Fast service | Best prices | Trusted by many' };
/** The 3 feature boxes, keeping the spaces the person is typing. */
// Only the spaces around each | separator are removed, never ones typed at the very start or end.
const featureList = (v: string) => [...v.split('|').map((x, i, all) => x.slice(i > 0 && x.startsWith(' ') ? 1 : 0, i < all.length - 1 && x.endsWith(' ') ? -1 : undefined)), '', '', ''].slice(0, 3);
const fillSample = (d: Design, layout: string): Partial<Design> => (LAYOUTS[layout]?.fields.includes('website') && !d.tagline && !d.website && !d.phone && !d.features ? { ...SAMPLE, shop: d.shop || 'Your Brand' } : {});
type Out = 'png' | 'jpg' | 'webp' | 'pdf';
type Tab = 'design' | 'details' | 'style';
type Drag = { box: { x: number; y: number; w: number; h: number }; key: Box['key']; mode: 'move' | 'resize'; px: number; py: number; start: { x: number; y: number; s: number }; cx: number; cy: number; dist: number; id: number };
const THUMB = 150;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** One small live preview of a layout, drawn with the person's own text, colours and picture. */
function Thumb({ layout, d, matrix, img, logo, on, pick, label, note }: { layout: string; d: Design; matrix: Matrix | null; img: ImageBitmap | null; logo: ImageBitmap | null; on: boolean; pick: () => void; label?: string; note?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c || !matrix) return;
    const f = pxSize(d.template), k = THUMB / Math.max(f.w, f.h) * Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.max(40, Math.round(f.w * k)); c.height = Math.max(40, Math.round(f.h * k));
    drawDesign(c.getContext('2d')!, c.width, c.height, { ...d, ...fillSample(d, layout), layout, pos: {} }, matrix, img, logo);
  }, [layout, d, matrix, img, logo]);
  return (
    <button type="button" className="layout-card" aria-pressed={on} onClick={pick}>
      <span className="layout-thumb"><canvas ref={ref} aria-hidden="true" /></span>
      <b>{label ?? LAYOUTS[layout].label}</b><span className="small muted">{note ?? LAYOUTS[layout].note}</span>
    </button>
  );
}
/** Template studio: pick a size and template, edit text, colours and picture, move things on the preview, download. */
export default function QrStudio({ url, initial, onChange, demo = false, title = '' }: { url: string; initial?: Design; onChange?: (d: Design) => void; demo?: boolean; title?: string }) {
  const [d, setD] = useState<Design>(() => cleanDesign(initial ?? DEFAULT_DESIGN)), [img, setImg] = useState<ImageBitmap | null>(null), [logo, setLogo] = useState<ImageBitmap | null>(null), [matrix, setMatrix] = useState<Matrix | null>(null);
  const [tab, setTab] = useState<Tab>('design'), [out, setOut] = useState<Out>('png'), [busy, setBusy] = useState(false), [error, setError] = useState(''), [note, setNote] = useState('');
  const [boxes, setBoxes] = useState<Box[]>([]), [sel, setSel] = useState<Box['key'] | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), first = useRef(true), drag = useRef<Drag | null>(null);
  // Raw text is kept while typing, so spaces work. Only the saved copy is cleaned.
  const set = (p: Partial<Design>) => setD((x) => ({ ...x, ...p }));
  const t = TEMPLATES[d.template], size = pxSize(d.template), moved = Object.keys(d.pos).length > 0 || d.photo.x !== 0 || d.photo.y !== 0 || d.photo.z !== 1;

  const unsaved = useRef<Design | null>(null), saver = useRef(onChange);
  saver.current = onChange;
  useEffect(() => { // save quietly after the person stops changing things
    if (first.current) { first.current = false; return; }
    if (!onChange) return;
    unsaved.current = d;
    const id = setTimeout(() => { unsaved.current = null; onChange(cleanDesign(d)); }, 700);
    return () => clearTimeout(id);
  }, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  // Pressing "Done" straight after a change must not lose it.
  useEffect(() => () => { if (unsaved.current) saver.current?.(cleanDesign(unsaved.current)); unsaved.current = null; }, []);
  useEffect(() => {
    let live = true;
    import('qrcode').then(({ default: Q }) => { const q = Q.create(url, { errorCorrectionLevel: 'Q' }); if (live) { setMatrix({ size: q.modules.size, get: (r, c) => q.modules.get(r, c) as number }); setError(''); } }).catch(() => setError('This link is too long for a QR code.'));
    return () => { live = false; };
  }, [url]);
  useEffect(() => {
    const c = canvas.current; if (!c || !matrix) return;
    const k = Math.min(1, 760 / Math.max(size.w, size.h)) * Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(size.w * k); c.height = Math.round(size.h * k);
    setBoxes(drawDesign(c.getContext('2d')!, c.width, c.height, d, matrix, img, logo));
  }, [d, matrix, img, logo, size.w, size.h]);
  useEffect(() => { if (sel && !boxes.some((b) => b.key === sel)) setSel(null); }, [boxes, sel]);

  /** Reads a picture or logo on the device. Nothing is uploaded or saved. */
  async function pick([f]: File[], as: 'photo' | 'logo' = 'photo') {
    if (!f) return; setError('');
    try {
      const max = as === 'logo' ? 800 : 2400, b = await decodeImage(f), s = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas');
      c.width = Math.round(b.width * s); c.height = Math.round(b.height * s); c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height);
      if (as === 'logo') setLogo(await createImageBitmap(c));
      else { setImg(await createImageBitmap(c)); set({ photo: { x: 0, y: 0, z: 1 } }); }
    } catch (e) { setError((e as Error).message); }
  }
  /** Picks a layout; business designs get example text in empty boxes so the card looks complete. */
  const chooseLayout = (layout: string, extra: Partial<Design> = {}) => setD((x) => ({ ...x, ...extra, ...fillSample(x, layout), layout, pos: {} }));
  async function save() {
    if (!matrix || demo) return; setBusy(true); setError(''); setNote('');
    try {
      const { w, h } = size, c = document.createElement('canvas'); c.width = w; c.height = h;
      drawDesign(c.getContext('2d')!, w, h, d, matrix, img, logo);
      const name = `qr-${d.layout}-${d.template}`, blob = (type: string) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('This size is too large for your device. Choose a smaller size.'))), type, 0.95));
      if (out === 'pdf') {
        const { PDFDocument } = await import('pdf-lib'), pdf = await PDFDocument.create(), pt = SCREEN.has(d.template) ? 0.75 : 72 / 25.4;
        const page = pdf.addPage([t.w * pt, t.h * pt]), png = await pdf.embedPng(new Uint8Array(await (await blob('image/png')).arrayBuffer()));
        page.drawImage(png, { x: 0, y: 0, width: t.w * pt, height: t.h * pt });
        download(new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' }), `${name}.pdf`);
      } else download(await blob(out === 'png' ? 'image/png' : out === 'jpg' ? 'image/jpeg' : 'image/webp'), `${name}.${out}`);
      // History keeps the details only. The picture is never sent anywhere.
      const where = await saveHistory({ kind: 'poster', title: title || d.headline || d.shop || 'QR poster', target: url, qr_type: 'url', template: d.template, layout: d.layout, format: out, design: cleanDesign(d) });
      setNote(where === 'account' ? 'Downloaded and added to your QR history.' : 'Downloaded. Added to the QR history in this browser.');
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }

  /* ---------- moving and resizing on the preview ---------- */
  const current = (key: Box['key']) => (key === 'photo' ? { x: d.photo.x, y: d.photo.y, s: d.photo.z } : d.pos[key as Part] ?? { x: 0, y: 0, s: 1 });
  function apply(key: Box['key'], v: { x: number; y: number; s: number }) {
    const c = canvas.current, box = boxes.find((b) => b.key === key);
    if (c && box && key !== 'photo') { // a move stops at the edge of the card
      const now = current(key);
      v = { ...v, x: now.x + keepInside(v.x - now.x, box.x / c.width, box.w / c.width), y: now.y + keepInside(v.y - now.y, box.y / c.height, box.h / c.height) };
    }
    if (key === 'photo') set({ photo: { x: clamp(v.x, -1, 1), y: clamp(v.y, -1, 1), z: clamp(v.s, 1, 4) } });
    else setD((x) => ({ ...x, pos: { ...x.pos, [key]: { x: clamp(v.x, -0.9, 0.9), y: clamp(v.y, -0.9, 0.9), s: clamp(v.s, key === 'qr' ? 0.6 : 0.3, 3) } } }));
  }
  function reset(key: Box['key'] | 'all') {
    if (key === 'all') { set({ pos: {}, photo: { x: 0, y: 0, z: 1 } }); setSel(null); return; }
    if (key === 'photo') set({ photo: { x: 0, y: 0, z: 1 } });
    else setD((x) => { const pos = { ...x.pos }; delete pos[key as Part]; return { ...x, pos }; });
  }
  /** Pointer position as a share of the canvas (0 to 1). */
  function at(e: React.PointerEvent) {
    const r = stage.current!.getBoundingClientRect();
    return { px: (e.clientX - r.left) / r.width, py: (e.clientY - r.top) / r.height };
  }
  function down(e: React.PointerEvent, mode: 'move' | 'resize' = 'move') {
    const c = canvas.current; if (!c) return;
    const { px, py } = at(e), x = px * c.width, y = py * c.height;
    const hit = mode === 'resize' && sel ? boxes.find((b) => b.key === sel) : [...boxes].reverse().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (!hit) { setSel(null); return; }
    e.preventDefault(); e.stopPropagation();
    setSel(hit.key);
    const cx = (hit.x + hit.w / 2) / c.width, cy = (hit.y + hit.h / 2) / c.height;
    drag.current = { box: { x: hit.x / c.width, y: hit.y / c.height, w: hit.w / c.width, h: hit.h / c.height }, key: hit.key, mode, px, py, start: current(hit.key), cx, cy, dist: Math.max(0.01, Math.hypot(px - cx, py - cy)), id: e.pointerId };
    stage.current!.setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent) {
    const g = drag.current; if (!g || g.id !== e.pointerId) return;
    const { px, py } = at(e), s = g.start;
    if (g.mode === 'resize') { apply(g.key, { ...s, s: s.s * (Math.hypot(px - g.cx, py - g.cy) / g.dist) }); return; }
    // The picture pans inside its box; everything else moves on the page.
    if (g.key === 'photo') { apply('photo', { ...s, x: s.x + (px - g.px) * 3, y: s.y + (py - g.py) * 3 }); return; }
    const x = s.x + keepInside(px - g.px, g.box.x, g.box.w), y = s.y + keepInside(py - g.py, g.box.y, g.box.h);
    setD((v) => ({ ...v, pos: { ...v.pos, [g.key as Part]: { x: clamp(x, -0.9, 0.9), y: clamp(y, -0.9, 0.9), s: s.s } } }));
  }
  function up(e: React.PointerEvent) { if (drag.current?.id === e.pointerId) drag.current = null; }
  function keys(e: React.KeyboardEvent) {
    if (!sel) return;
    const v = current(sel), step = e.shiftKey ? 0.02 : 0.005, k = sel === 'photo' ? 3 : 1;
    const map: Record<string, () => void> = {
      ArrowLeft: () => apply(sel, { ...v, x: v.x - step * k }), ArrowRight: () => apply(sel, { ...v, x: v.x + step * k }),
      ArrowUp: () => apply(sel, { ...v, y: v.y - step * k }), ArrowDown: () => apply(sel, { ...v, y: v.y + step * k }),
      '+': () => apply(sel, { ...v, s: v.s * 1.05 }), '=': () => apply(sel, { ...v, s: v.s * 1.05 }), '-': () => apply(sel, { ...v, s: v.s / 1.05 }),
      Escape: () => setSel(null), Delete: () => reset(sel), Backspace: () => reset(sel),
    };
    if (map[e.key]) { e.preventDefault(); map[e.key](); }
  }
  const pct = (b: Box) => { const c = canvas.current; return c ? { left: `${(b.x / c.width) * 100}%`, top: `${(b.y / c.height) * 100}%`, width: `${(b.w / c.width) * 100}%`, height: `${(b.h / c.height) * 100}%` } : {}; };
  const selBox = sel ? boxes.find((b) => b.key === sel) : undefined, selVal = sel ? current(sel) : null;

  const text = (id: string, label: string, key: TextField, max: number, hint?: string, placeholder?: string) => (
    <div className="field"><label htmlFor={id}>{label}</label><input id={id} className="input" maxLength={max} placeholder={placeholder} value={d[key]} onChange={(e) => set({ [key]: e.target.value })} />{hint && <span className="small muted">{hint}</span>}</div>
  );
  const fields = LAYOUTS[d.layout].fields, rich = fields.includes('website'); // rich designs also show a logo
  const sizes = (screen: boolean) => Object.entries(TEMPLATES).filter(([k]) => SCREEN.has(k) === screen).map(([k, v]) => <option key={k} value={k}>{v.label} ({v.mm})</option>);
  const next = (to: Tab, label: string) => <button type="button" className="btn sm primary studio-next" onClick={() => setTab(to)}>Next: {label} <Icon name="right" size={14} /></button>;
  return (
    <div className="studio">
      <div className="studio-controls">
        <Tabs value={tab} onChange={setTab} options={[['design', '1 Design'], ['details', '2 Your details'], ['style', '3 Style (optional)']]} />
        <div style={{ marginTop: 16 }}>
          {tab === 'design' && (
            <>
              <div className="field"><label htmlFor="st-size">Size</label>
                <select id="st-size" className="input" value={d.template} onChange={(e) => set({ template: e.target.value, pos: {} })}>
                  <optgroup label="For printing">{sizes(false)}</optgroup><optgroup label="For phone and social media">{sizes(true)}</optgroup>
                </select></div>
              <div className="field"><span className="label">Tap a design</span>
                <div className="layout-grid">{READY.map((r) => <Thumb key={r.name} layout={r.d.layout!} d={{ ...d, ...r.d }} matrix={matrix} img={img} logo={logo} label={r.name} note={LAYOUTS[r.d.layout!].label}
                  on={d.layout === r.d.layout && d.bg === r.d.bg && d.accent === r.d.accent} pick={() => chooseLayout(r.d.layout!, r.d)} />)}</div></div>
              {next('details', 'your details')}
            </>
          )}
          {tab === 'details' && (
            <>
              <p className="small muted">Fill what you want to show. Empty boxes stay hidden. Then press Download.</p>
              {fields.includes('shop') && text('st-shop', 'Shop or brand name', 'shop', 50, undefined, 'NumSkillz')}
              {fields.includes('tagline') && text('st-tag', 'Tagline under the name', 'tagline', 50, undefined, 'Learn • Practice • Grow')}
              {text('st-h', 'Big heading', 'headline', 60, 'Short works best, for example "Scan to order".')}
              {text('st-s', 'Small line', 'sub', 90)}
              {text('st-c', rich ? 'Button under the QR' : 'Text near the QR', 'cta', 40, undefined, 'Scan me')}
              {rich && <div className="pair">{text('st-web', 'Website', 'website', 60, undefined, 'www.yourshop.in')}{text('st-ph', 'Phone or WhatsApp', 'phone', 30, undefined, '+91 98765 43210')}</div>}
              {fields.includes('features') && (
                <div className="field"><span className="label">Feature band (up to 3)</span>
                  <div className="feat3">{[0, 1, 2].map((i) => { const list = featureList(d.features); return (
                    <input key={i} className="input" aria-label={`Feature ${i + 1}`} maxLength={36} placeholder={['Online courses', 'Skill development', 'Better career'][i]} value={list[i]}
                      onChange={(e) => { list[i] = e.target.value.replace(/\|/g, ''); set({ features: list.some(Boolean) ? list.join(' | ') : '' }); }} />); })}</div></div>
              )}
              {rich && <div className="field"><span className="label">Logo</span>
                <div className="actions">
                  <label className="btn" style={{ cursor: 'pointer' }}><Icon name="upload" size={16} /> {logo ? 'Change logo' : 'Add logo'}<input type="file" className="sr-only" accept="image/*" onChange={(e) => { pick([...(e.target.files || [])], 'logo'); e.target.value = ''; }} /></label>
                  {logo && <button type="button" className="btn sm" onClick={() => setLogo(null)}>Remove</button>}
                </div>
                <p className="small muted">Without a logo, the first letter of your shop name is shown.</p>
              </div>}
              {!rich && <div className="field"><span className="label">Your shop or product picture <span className="muted small">(optional)</span></span>
                <div className="actions">
                  <label className="btn" style={{ cursor: 'pointer' }}><Icon name="upload" size={16} /> {img ? 'Change picture' : 'Add picture'}<input type="file" className="sr-only" accept="image/*" onChange={(e) => { pick([...(e.target.files || [])]); e.target.value = ''; }} /></label>
                  {img && <button type="button" className="btn sm" onClick={() => { setImg(null); setSel(null); }}>Remove</button>}
                </div>
                <p className="small muted">The picture stays on your device: it is never uploaded or saved.</p>
              </div>}
              {next('style', 'colours (optional)')}
            </>
          )}
          {tab === 'style' && (
            <>
              <div className="field"><span className="label">Colour sets</span>
                <div className="chips">{PRESETS.map(([n, p]) => <button type="button" key={n} className="chip" aria-pressed={d.bg === p.bg && d.accent === p.accent} onClick={() => set(p)}><span className="dot" style={{ background: p.bg, boxShadow: `inset -6px 0 0 ${p.accent}`, marginRight: 6 }} />{n}</button>)}</div></div>
              <div className="pair">
                {(['bg', 'accent', 'text'] as const).map((k) => <div key={k} className="field"><label htmlFor={`sc-${k}`}>{k === 'bg' ? 'Background' : k === 'accent' ? 'Accent' : 'Text'}</label><input id={`sc-${k}`} type="color" className="input" value={d[k]} onChange={(e) => set({ [k]: e.target.value })} /></div>)}
                <div className="field"><span className="label">QR style</span><Tabs value={d.style} onChange={(v) => set({ style: v })} options={[['square', 'Square'], ['dots', 'Dots']]} /></div>
              </div>
              <div className="field"><span className="label">Lettering</span><Tabs value={d.font} onChange={(v) => set({ font: v })} options={Object.entries(FONTS) as [string, string][]} /></div>
              <div className="field"><span className="label">Background picture <span className="muted small">(optional)</span></span>
                <div className="actions">
                  <label className="btn sm" style={{ cursor: 'pointer' }}><Icon name="upload" size={14} /> {img ? 'Change picture' : 'Add picture'}<input type="file" className="sr-only" accept="image/*" onChange={(e) => { pick([...(e.target.files || [])]); e.target.value = ''; }} /></label>
                  {img && <button type="button" className="btn sm" onClick={() => { setImg(null); setSel(null); }}>Remove</button>}
                </div>
                {img && (
                  <>
                    <div className="field" style={{ marginTop: 14 }}><span className="label">Where the picture goes</span>
                      <Tabs value={d.photoBg ? 'bg' : 'box'} onChange={(v) => set({ photoBg: v === 'bg' })} options={[['box', 'In the template'], ['bg', 'Full background']]} /></div>
                    {d.photoBg && <div className="field"><label htmlFor="st-shade">Colour shade over the picture: {Math.round(d.shade * 100)}%</label>
                      <input id="st-shade" type="range" min={0} max={90} value={Math.round(d.shade * 100)} onChange={(e) => set({ shade: Number(e.target.value) / 100 })} /></div>}
                    <div className="field"><label htmlFor="st-zoom">Picture zoom: {Math.round(d.photo.z * 100)}%</label>
                      <input id="st-zoom" type="range" min={100} max={400} value={Math.round(d.photo.z * 100)} onChange={(e) => set({ photo: { ...d.photo, z: Number(e.target.value) / 100 } })} /></div>
                    <button type="button" className="btn sm" onClick={() => reset('photo')}>Centre the picture</button>
                  </>
                )}
              </div>
              <div className="field"><span className="label">More templates, in your colours</span>
                <div className="layout-grid">{Object.keys(LAYOUTS).map((k) => <Thumb key={k} layout={k} d={d} matrix={matrix} img={img} logo={logo} on={d.layout === k} pick={() => chooseLayout(k)} />)}</div></div>
            </>
          )}
        </div>
        <button type="button" className="btn sm" style={{ marginTop: 8 }} onClick={() => { setD({ ...DEFAULT_DESIGN, template: d.template }); setImg(null); setLogo(null); setSel(null); setTab('design'); }}>Start over</button>
      </div>
      <div className="studio-preview">
        <div className="paper">
          <div ref={stage} className="studio-stage" tabIndex={0} role="application" aria-label="Design preview. Click or tap a part to select it, drag to move, drag the corner dot to resize. Arrow keys move, plus and minus resize."
            onPointerDown={(e) => down(e)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}>
            <canvas ref={canvas} className="studio-canvas" aria-hidden="true" />
            {selBox && (
              <div className="sel-box" style={pct(selBox)}>
                <span className="sel-tag">{NAMES[selBox.key]}</span>
                <span className="sel-handle" onPointerDown={(e) => down(e, 'resize')} aria-hidden="true" />
              </div>
            )}
          </div>
        </div>
        {sel && selVal ? (
          <div className="sel-bar card">
            <b>{NAMES[sel]}</b>
            <label className="small" htmlFor="sel-size">{sel === 'photo' ? 'Zoom' : 'Size'} {Math.round(selVal.s * 100)}%</label>
            <input id="sel-size" type="range" min={sel === 'photo' ? 100 : sel === 'qr' ? 60 : 30} max={sel === 'photo' ? 400 : 300} value={Math.round(selVal.s * 100)} onChange={(e) => apply(sel, { ...selVal, s: Number(e.target.value) / 100 })} />
            <span className="actions"><button type="button" className="btn sm" onClick={() => reset(sel)}>Reset</button><button type="button" className="btn sm" onClick={() => setSel(null)}>Done</button></span>
          </div>
        ) : (
          <p className="small muted studio-tip">Tip: tap any text, the QR or the picture on the preview to move it. Drag the corner dot to resize.
            {moved && <> <button type="button" className="link-btn" onClick={() => reset('all')}>Put everything back</button></>}</p>
        )}
        <p className="small muted" style={{ textAlign: 'center' }}>{t.label}, {t.mm}. {SCREEN.has(d.template) ? 'Image' : 'Print file'} {size.w} × {size.h} px.</p>
        {demo && <p className="small" style={{ textAlign: 'center' }}>This is a sample QR. Paste your link above to make the real one and unlock the download.</p>}
        <div className="field"><span className="label">Download as</span><Tabs value={out} onChange={setOut} options={[['png', 'PNG'], ['jpg', 'JPG'], ['webp', 'WebP'], ['pdf', 'PDF']]} /></div>
        {error && <p className="error" role="alert">{error}</p>}
        {note && <p className="small ok-text" role="status">{note}</p>}
        <button type="button" className="btn primary" disabled={!matrix || busy || demo} onClick={save}><Icon name="download" size={16} /> {busy ? 'Preparing...' : `Download ${out.toUpperCase()}`}</button>
        <p className="small muted" style={{ textAlign: 'center' }}>{SCREEN.has(d.template) ? 'Ready for WhatsApp status, Instagram and Facebook.' : 'Take the PDF to any print shop. Test-scan the print before ordering many.'}</p>
      </div>
    </div>
  );
}
