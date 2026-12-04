'use client';
import { useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { Dropzone, download } from '../shared/fields';

type Item = { id: number; name: string; pages: number; data: ArrayBuffer };
export default function PdfMergeTool() {
  const [items, setItems] = useState<Item[]>([]), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const drag = useRef<number | null>(null), next = useRef(1);
  async function add(files: File[]) {
    setError('');
    const { pageCount } = await import('./merge'); // pdf-lib loads only when needed
    for (const f of files) {
      try {
        if (f.size > 50 * 1048576) throw new Error();
        const data = await f.arrayBuffer(), pages = await pageCount(data), id = next.current++;
        setItems((list) => [...list, { id, name: f.name, pages, data }]);
      } catch { setError(`${f.name} could not be added. It may not be a PDF, may be password protected, or is over 50 MB.`); }
    }
  }
  const move = (from: number, to: number) => setItems((list) => {
    if (to < 0 || to >= list.length) return list;
    const copy = [...list]; copy.splice(to, 0, ...copy.splice(from, 1)); return copy;
  });
  async function go() {
    setBusy(true);
    try { const { merge } = await import('./merge'); download(new Blob([(await merge(items.map((i) => i.data))) as BlobPart], { type: 'application/pdf' }), 'merged.pdf'); }
    catch { setError('The files could not be merged.'); }
    setBusy(false);
  }
  return (
    <section className="card lg section narrow">
      <Dropzone accept="application/pdf" multiple onFiles={add} title="Add PDF files" hint="or drop them here" />
      {items.length > 0 && <div className="label" style={{ margin: '16px 0 8px' }}>Order (drag to change)</div>}
      <ol className="well list" style={{ listStyle: 'none', padding: 12, margin: 0, display: items.length ? 'grid' : 'none' }}>
        {items.map((it, i) => (
          <li key={it.id} className="filerow" draggable onDragStart={() => { drag.current = i; }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (drag.current !== null) move(drag.current, i); drag.current = null; }}>
            <span className="go" style={{ cursor: 'grab' }}><Icon name="grip" size={14} /></span><b>{i + 1}</b>
            <span className="grow"><b>{it.name}</b><br /><span className="small muted">{it.pages} {it.pages === 1 ? 'page' : 'pages'}</span></span>
            <button className="btn sm" aria-label={`Move ${it.name} up`} disabled={i === 0} onClick={() => move(i, i - 1)}><Icon name="up" size={14} /></button>
            <button className="btn sm" aria-label={`Move ${it.name} down`} disabled={i === items.length - 1} onClick={() => move(i, i + 1)}><Icon name="down" size={14} /></button>
            <button className="btn sm" aria-label={`Remove ${it.name}`} onClick={() => setItems(items.filter((x) => x.id !== it.id))}><Icon name="x" size={14} /></button>
          </li>
        ))}
      </ol>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions" style={{ justifyContent: 'space-between', marginTop: 16 }}>
        <span className="small muted">{items.reduce((n, i) => n + i.pages, 0)} pages total</span>
        <div className="actions"><button className="btn" onClick={() => { setItems([]); setError(''); }}>Reset</button><button className="btn primary" disabled={items.length < 2 || busy} onClick={go}><Icon name="download" /> {busy ? 'Merging...' : 'Merge PDFs'}</button></div>
      </div>
      <p className="small muted">Merged in your browser. Nothing is uploaded.</p>
    </section>
  );
}
