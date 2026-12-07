'use client';
import { useState } from 'react';
import Link from 'next/link';
import QrStudio from './QrStudio';
import { withScheme } from '../qr/payload';

const SAMPLE = 'https://quicktoolbox.numskillz.in/';
/** Public template studio for any web link. The preview works at once; the download needs a real link. */
export default function QrStudioTool() {
  const [link, setLink] = useState('');
  let url = '';
  try { const u = new URL(withScheme(link)); if (/^https?:$/.test(u.protocol) && u.hostname.includes('.')) url = u.toString(); } catch { /* not a link yet */ }
  return (
    <section className="card lg section">
      <div className="field"><label htmlFor="qs-link">Where should the QR code go?</label>
        <input id="qs-link" className="input" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Your website, menu, Google Maps or WhatsApp link" /></div>
      <QrStudio url={url || SAMPLE} demo={!url} />
      <p className="muted small">Want scans counted, or the QR to open WhatsApp directly? <Link href="/account/">Make a free account</Link> and design the same templates there.</p>
    </section>
  );
}
