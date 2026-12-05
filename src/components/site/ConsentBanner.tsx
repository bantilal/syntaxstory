'use client';
import { useEffect, useState } from 'react';
import Icon from '../ui/Icon';

function load(src: string) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement('script'); s.async = true; s.src = src; s.crossOrigin = 'anonymous'; document.head.appendChild(s);
}
function apply(value: string, gaId: string, adsId: string) {
  if ((value === 'all' || value === 'analytics') && gaId) {
    const w = window as any; w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('js', new Date()); w.gtag('config', gaId);
    load(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
  }
  if (value === 'all' && adsId) { const w = window as any; (w.adsbygoogle = w.adsbygoogle || []).pauseAdRequests = 0; }
  if (value === 'all' && adsId) load(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsId)}`);
}
export default function ConsentBanner({ enabled, gaId, adsId }: { enabled: boolean; gaId: string; adsId: string }) {
  const [open, setOpen] = useState(false);
  const [manage, setManage] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem('consent');
    if (saved) apply(saved, gaId, adsId); else if (enabled) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener('consent-open', reopen);
    return () => window.removeEventListener('consent-open', reopen);
  }, [enabled, gaId, adsId]);
  const choose = (v: string) => { localStorage.setItem('consent', v); setOpen(false); apply(v, gaId, adsId); window.dispatchEvent(new Event('consent')); };
  if (!open) return null;
  return (
    <div className="consent glass rise" role="dialog" aria-label="Your privacy choices">
      <h3 style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Icon name="shield" /> Your privacy choices</h3>
      <p className="small muted">We use cookies for analytics and ads. Choose what you allow.</p>
      {manage ? (
        <div className="actions">
          <label className="small"><input type="checkbox" className="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Allow analytics</label>
          <button className="btn sm" onClick={() => choose(analytics ? 'analytics' : 'none')}>Save choice</button>
        </div>
      ) : (
        <div className="actions">
          <button className="btn primary sm" onClick={() => choose('all')}>Accept all</button>
          <button className="btn sm" onClick={() => choose('none')}>Reject all</button>
          <button className="btn sm" onClick={() => setManage(true)}>Manage</button>
        </div>
      )}
    </div>
  );
}
