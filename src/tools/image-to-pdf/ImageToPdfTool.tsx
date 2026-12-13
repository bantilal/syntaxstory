'use client';
import { useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { useHoldDrag } from '@/components/site/useHoldDrag';
import { Dropzone, download, Tabs } from '../shared/fields';
import { kb } from '@/lib/format';

type Item = { id: number; file: File; url: string };
type Size = 'a4' | 'letter' | 'fit';
const SIZES: Record<'a4' | 'letter', [number, number]> = { a4: [595.28, 841.89], letter: [612, 792] };

/** Puts pictures on PDF pages, one picture per page, in the order you choose. */
export default function ImageToPdfTool({ from = '' }: { from?: string }) {
  const [items, setItems] = useState<Item[]>([]), [size, setSize] = useState<Size>('a4'), [margin, setMargin] = useState<'0' | '24' | '48'>('24');
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const next = useRef(1);
  const { root, drag, start } = useHoldDrag((id, zone) => move(items.findIndex((x) => String(x.id) === id), Number(zone)));
  const accept = from ? `image/${from === 'jpg' ? 'jpeg' : from}` : 'image/*';
  const add = (files: File[]) => { setError(''); setItems((l) => [...l, ...files.filter((f) => f.type.startsWith('image/')).map((file) => ({ id: next.current++, file, url: URL.createObjectURL(file) }))]); };
  const move = (a: number, b: number) => setItems((l) => { if (b < 0 || b >= l.length) return l; const c = [...l]; c.splice(b, 0, ...c.splice(a, 1)); return c; });
  async function go() {
    setBusy(true); setError('');
    try {
      const { PDFDocument } = await import('pdf-lib'), { decodeImage, encodeImage } = await import('../shared/image');
      const pdf = await PDFDocument.create(), m = Number(margin);
      for (const it of items) {
        const type = it.file.type;
        let bytes: Uint8Array, png = type === 'image/png', w: number, h: number;
        const img = await decodeImage(it.file); w = img.width; h = img.height;
        if (type === 'image/png' || type === 'image/jpeg') bytes = new Uint8Array(await it.file.arrayBuffer());
        else { bytes = new Uint8Array(await (await encodeImage(img, 'png')).arrayBuffer()); png = true; } // WebP, GIF and others go through PNG
        const embedded = png ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
        const [pw, ph] = size === 'fit' ? [w + m * 2, h + m * 2] : (w > h ? [SIZES[size][1], SIZES[size][0]] : SIZES[size]);
        const page = pdf.addPage([pw, ph]), k = Math.min((pw - m * 2) / w, (ph - m * 2) / h);
        page.drawImage(embedded, { x: (pw - w * k) / 2, y: (ph - h * k) / 2, width: w * k, height: h * k });
      }
      download(new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' }), 'images.pdf');
    } catch (e) { setError((e as Error).message || 'The PDF could not be created.'); }
    setBusy(false);
  }
  return (
    <section className="card lg section narrow">
      {drag && <div className="drag-ghost" style={{ left: drag.x, top: drag.y }}>{drag.label}</div>}
      <Dropzone accept={accept} multiple onFiles={add} title={from ? `Add ${from.toUpperCase()} pictures` : 'Add pictures'} hint="or drop them here. JPG, PNG, WebP and more" />
      {items.length > 0 && <div className="label" style={{ margin: '16px 0 8px' }}>Page order (drag to change)</div>}
      <div ref={root}><ol className="well list" style={{ listStyle: 'none', padding: 12, margin: 0, display: items.length ? 'grid' : 'none' }}>
        {items.map((it, i) => (
          <li key={it.id} className="filerow" data-zone={i} data-dragging={drag?.id === String(it.id) || undefined} data-over={drag?.over === String(i) || undefined}>
            <span className="go drag-handle" data-grip onPointerDown={(e) => start(e, String(it.id), it.file.name)}><Icon name="grip" size={14} /></span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={it.url} alt="" className="mini" />
            <span className="grow"><b>{i + 1}. {it.file.name}</b><br /><span className="small muted">{kb(it.file.size)}</span></span>
            <button className="btn sm" aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}><Icon name="up" size={14} /></button>
            <button className="btn sm" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}><Icon name="down" size={14} /></button>
            <button className="btn sm" aria-label="Remove" onClick={() => { URL.revokeObjectURL(it.url); setItems(items.filter((x) => x.id !== it.id)); }}><Icon name="x" size={14} /></button>
          </li>
        ))}
      </ol></div>
      <div className="pair">
        <div className="field"><span className="label">Page size</span><Tabs<Size> value={size} onChange={setSize} options={[['a4', 'A4'], ['letter', 'Letter'], ['fit', 'Same as picture']]} /></div>
        <div className="field"><span className="label">Margin</span><Tabs value={margin} onChange={setMargin} options={[['0', 'None'], ['24', 'Small'], ['48', 'Big']]} /></div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions" style={{ justifyContent: 'space-between' }}>
        <span className="small muted">{items.length} {items.length === 1 ? 'page' : 'pages'}</span>
        <div className="actions"><button className="btn" onClick={() => { items.forEach((i) => URL.revokeObjectURL(i.url)); setItems([]); setError(''); }}>Reset</button><button className="btn primary" disabled={!items.length || busy} onClick={go}><Icon name="download" /> {busy ? 'Creating...' : 'Create PDF'}</button></div>
      </div>
      <p className="small muted">The PDF is created on your device. Nothing is uploaded.</p>
    </section>
  );
}
