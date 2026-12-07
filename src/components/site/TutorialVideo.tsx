'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from '../ui/Icon';

const SCENES = [
  { title: 'Sign up with your real email', text: 'Make a free account. We send a 6 digit code to confirm your email, so only genuine users get in.' },
  { title: 'Add your links', text: 'WhatsApp, call, Instagram, Snapchat, website. Type just the number or username.' },
  { title: 'Design your QR poster', text: 'Pick a size, add your shop picture, choose colours and download a print-ready PDF.' },
  { title: 'Print it and put it up', text: 'Take the file to any print shop. Stands and cards are small and cheap.' },
  { title: 'Customers scan, you track', text: 'The QR opens your page or goes straight to WhatsApp. See every view, scan and tap in your dashboard.' },
];
const SECONDS = 5, TICKS = SECONDS * 10;
const QR = (size: number) => <span className="vqr" style={{ width: size, height: size }}><Icon name="qr" size={size * 0.78} /></span>;

/** Short animated walkthrough of the link page and QR poster feature. Plays by itself; pause and step buttons are included. */
export default function TutorialVideo() {
  const [scene, setScene] = useState(0), [playing, setPlaying] = useState(true), [t, setT] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setT((x) => x + 1), 100);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => { if (t >= TICKS) { setScene((s) => (s + 1) % SCENES.length); setT(0); } }, [t]);
  const go = (n: number) => { setScene(n); setT(0); };
  const s = SCENES[scene], late = t > 25;
  return (
    <section className="section tutorial" aria-label="How it works">
      <div className="section-head"><h2>See how it works in 25 seconds</h2></div>
      <div className="card lg tutor">
        <div className="vstage" aria-hidden="true">
          <div className="vbar"><i /><i /><i /><span>{scene < 3 ? 'quicktoolbox.numskillz.in/account' : scene === 3 ? 'Your shop counter' : 'Customer phone'}</span></div>
          <div className="vbody" key={scene}>
            {scene === 0 && (
              <div className="vcard">
                <b>Create your account</b>
                <div className="vin">ravi@gmail.com</div>
                <small className="vlabel">Enter the 6 digit code</small>
                <div className="votp">{[4, 8, 2, 9, 1, 6].map((n, i) => <i key={i} className={t > 6 + i * 4 ? 'on' : ''}>{t > 6 + i * 4 ? n : ''}</i>)}</div>
                <div className={`vbtn ${t > 34 ? 'ok' : ''}`}>{t > 34 ? <><Icon name="check" size={14} /> Email verified</> : 'Verify'}</div>
              </div>
            )}
            {scene === 1 && (
              <div className="vcard">
                <b>Your links</b>
                {[['bell', 'WhatsApp', '+91 98765 43210'], ['phone', 'Call', '98765 43210'], ['image', 'Instagram', '@ravi.sweets'], ['link', 'Website', 'ravisweets.in']].map(([ic, a, b], i) => (
                  <div key={a} className={`vrow ${t > 4 + i * 8 ? 'on' : ''}`}><span className="vic"><Icon name={ic} size={14} /></span><em>{a}</em><span>{b}</span></div>
                ))}
              </div>
            )}
            {scene === 2 && (
              <div className="vdesign">
                <div className="vposter">
                  <div className="vphoto"><Icon name="image" size={22} /></div>
                  <small>RAVI SWEETS</small><b>Scan to order on WhatsApp</b>{QR(64)}
                </div>
                <div className="vtools">
                  <span className={`vchip ${t > 6 ? 'on' : ''}`}>Table stand 10 × 15 cm</span>
                  <span className={`vchip ${t > 16 ? 'on' : ''}`}>Add shop photo</span>
                  <span className={`vchip ${t > 26 ? 'on' : ''}`}><Icon name="download" size={12} /> PDF ready</span>
                </div>
              </div>
            )}
            {scene === 3 && (
              <div className="vshop">
                <div className="vcounter"><div className="vstand">{QR(46)}<small>Scan to order</small></div></div>
                <span className={`vchip ${t > 12 ? 'on' : ''}`}>Printed and ready</span>
              </div>
            )}
            {scene === 4 && (
              <div className="vscan">
                <div className="vphone"><div className="vscreen">{late ? <div className="vchat"><Icon name="bell" size={16} /> WhatsApp opened</div> : <div className="vcam">{QR(54)}</div>}</div></div>
                <div className="vstats">
                  <small className="vlabel">TODAY</small>
                  <div><span>QR scans</span><strong>{late ? 12 : 11}</strong></div>
                  <div><span>WhatsApp taps</span><strong>{late ? 8 : 7}</strong></div>
                  <div><span>Page views</span><strong>{late ? 15 : 14}</strong></div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="vinfo">
          <span className="vstep">Step {scene + 1} of {SCENES.length}</span>
          <h3>{s.title}</h3><p className="muted">{s.text}</p>
          <div className="vprog" aria-hidden="true"><i style={{ width: `${(t / TICKS) * 100}%` }} /></div>
          <div className="actions">
            <button className="btn iconbtn" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}><Icon name={playing ? 'x' : 'right'} size={16} /></button>
            <div className="chips">{SCENES.map((_, i) => <button key={i} className="chip" aria-pressed={i === scene} aria-label={`Step ${i + 1}`} onClick={() => go(i)}>{i + 1}</button>)}</div>
            <Link className="btn" href="/tutorial/">Full tutorial</Link><Link className="btn primary" href="/account/">Try it free</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
