'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import GenerateAd from '@/components/site/GenerateAd';
import Icon from '@/components/ui/Icon';
// Old: import QrDesigner from './QrDesigner'; // replaced by the studio with drag, resize and more sizes
import QrStudio from './QrStudio';
import { withScheme } from '../qr/payload';

const STEPS = ['Checking your link', 'Building the QR pattern', 'Adding error correction so it scans easily', 'Setting up your print layouts'];
const STEP_MS = 700;

function cleanLink(link: string) {
  try { const u = new URL(withScheme(link)); if (/^https?:$/.test(u.protocol) && u.hostname.includes('.')) return u.toString(); } catch { /* not a link yet */ }
  return '';
}

/** Public tool: poster, stand, card and banner designer for any web link. Nothing is made until the button is pressed. */
export default function QrDesignTool() {
  const [link, setLink] = useState(''), [made, setMade] = useState(''), [step, setStep] = useState(-1), [error, setError] = useState('');
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const working = step >= 0, url = cleanLink(link), stale = !!made && !working && url !== made;

  function generate(e: React.FormEvent) {
    e.preventDefault();
    if (working) return;
    if (!url) { setError('Enter a full link first, for example yourshop.com or a Google Maps link.'); return; }
    setError(''); setMade(''); setStep(0);
    let n = 0;
    timer.current = setInterval(() => {
      n += 1;
      if (n >= STEPS.length) { if (timer.current) clearInterval(timer.current); setStep(-1); setMade(url); } else setStep(n);
    }, STEP_MS);
  }

  return (
    <section className="card lg section">
      <form onSubmit={generate} noValidate>
        <div className="field"><label htmlFor="qd-link">Where should the QR code go?</label>
          <input id="qd-link" className="input" value={link} onChange={(e) => { setLink(e.target.value); setError(''); }} disabled={working} placeholder="Your website, menu, Google Maps or WhatsApp link" /></div>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn primary" disabled={working}><Icon name="qr" size={16} /> {working ? 'Generating...' : made ? 'Generate again' : 'Generate QR code'}</button>
        {stale && <span className="small muted" style={{ marginLeft: 10 }}>The link changed. Press the button to update the QR code.</span>}
      </form>
      {working && (
        <div className="card" role="status" aria-live="polite" style={{ marginTop: 16 }}>
          <div className="vprog" aria-hidden="true"><i style={{ width: `${((step + 1) / STEPS.length) * 100}%`, transition: 'width .6s ease' }} /></div>
          <ul className="small" style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 6 }}>
            {STEPS.map((s, i) => <li key={s} className={i > step ? 'muted' : ''}>{i < step ? <Icon name="check" size={14} /> : i === step ? '...' : '·'} {s}</li>)}
          </ul>
          <p className="small muted" style={{ margin: '10px 0 0' }}>Everything is made on your device. Your link is not sent anywhere.</p>
          <GenerateAd />
        </div>
      )}
      {made && !working && <div style={{ marginTop: 16 }}><QrStudio url={made} /></div>}
      {!made && !working && <p className="muted" style={{ marginTop: 12 }}>Paste your link and press <b>Generate QR code</b>. Want scans counted, or the QR to open WhatsApp directly? <Link href="/account/">Make a free account</Link>.</p>}
    </section>
  );
}
