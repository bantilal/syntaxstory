'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { Dropzone, download, Tabs } from '../shared/fields';

type Page = { n: number; blob: Blob; url: string };
type Fmt = 'jpg' | 'png';

/** Turns every page of a PDF into a picture, using pdf.js inside the browser. */
export default function PdfToImageTool({ to = 'jpg' }: { to?: Fmt }) {
  const [fmt, setFmt] = useState<Fmt>(to), [scale, setScale] = useState<'1' | '2' | '3'>('2');
  const [file, setFile] = useState<File | null>(null), [pages, setPages] = useState<Page[]>([]);
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [progress, setProgress] = useState('');
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach(URL.revokeObjectURL), []);
  function clear() { urls.current.forEach(URL.revokeObjectURL); urls.current = []; setPages([]); }
  async function run() {
    if (!file) return;
    setBusy(true); setError(''); clear();
    try {
      if (file.size > 60 * 1048576) throw new Error('This PDF is over 60 MB. Please use a smaller file.');
      const pdfjs = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
      const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }), pdf = await task.promise;
      if (pdf.numPages > 150) throw new Error('This PDF has over 150 pages. Split it first.');
      const mime = fmt === 'jpg' ? 'image/jpeg' : 'image/png';
      for (let n = 1; n <= pdf.numPages; n++) {
        setProgress(`Page ${n} of ${pdf.numPages}`);
        const page = await pdf.getPage(n), viewport = page.getViewport({ scale: Number(scale) * 1.3333 });
        const canvas = document.createElement('canvas'); canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext('2d')!; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('Could not create the image.'))), mime, 0.92));
        const url = URL.createObjectURL(blob); urls.current.push(url);
        setPages((p) => [...p, { n, blob, url }]);
        page.cleanup();
      }
      await task.destroy();
    } catch (e) {
      const msg = (e as Error).message || '';
      setError(/password/i.test(msg) ? 'This PDF is password protected. Unlock it first.' : msg.startsWith('This PDF') ? msg : 'This file could not be read as a PDF.');
    }
    setProgress(''); setBusy(false);
  }
  const base = (file?.name || 'page').replace(/\.pdf$/i, '');
  const save = (p: Page) => download(p.blob, `${base}-page-${p.n}.${fmt}`);
  return (
    <section className="card lg section narrow">
      <Dropzone accept="application/pdf" onFiles={([f]) => { setFile(f ?? null); clear(); setError(''); }} title="Drop a PDF here" hint="or browse. Pages become pictures on your device" />
      {file && <div className="filerow"><span className="iconwell"><Icon name="file" /></span><span className="grow"><b>{file.name}</b></span></div>}
      <div className="pair">
        <div className="field"><span className="label">Image format</span><Tabs<Fmt> value={fmt} onChange={(v) => { setFmt(v); clear(); }} options={[['jpg', 'JPG'], ['png', 'PNG']]} /></div>
        <div className="field"><span className="label">Quality</span><Tabs value={scale} onChange={(v) => { setScale(v); clear(); }} options={[['1', 'Normal'], ['2', 'High'], ['3', 'Very high']]} /></div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button className="btn primary" disabled={!file || busy} onClick={run}><Icon name="bolt" /> {busy ? progress || 'Working...' : `Convert to ${fmt.toUpperCase()}`}</button>
        {pages.length > 1 && !busy && <button className="btn" onClick={() => pages.forEach((p, i) => setTimeout(() => save(p), i * 250))}><Icon name="download" /> Download all ({pages.length})</button>}
      </div>
      {pages.length > 0 && (
        <div className="thumbs" aria-live="polite">
          {pages.map((p) => (
            <figure key={p.n} className="thumb">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`Page ${p.n}`} loading="lazy" />
              <figcaption><span className="small">Page {p.n}</span><button className="btn sm" onClick={() => save(p)}><Icon name="download" size={14} /></button></figcaption>
            </figure>
          ))}
        </div>
      )}
      <p className="small muted">Your PDF is never uploaded. Up to 150 pages and 60 MB.</p>
    </section>
  );
}
