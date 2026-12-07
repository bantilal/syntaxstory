'use client';
import { useEffect, useState } from 'react';
import Icon from '../ui/Icon';

// The choice is kept in a cookie (one year) and in localStorage, so it survives reloads even if one of them is blocked.
const KEY = 'consent';
export function readChoice(): string {
  try { const v = localStorage.getItem(KEY); if (v) return v; } catch { /* storage blocked */ }
  return document.cookie.split('; ').find((c) => c.startsWith(`${KEY}=`))?.split('=')[1] ?? '';
}
function saveChoice(v: string) {
  try { localStorage.setItem(KEY, v); } catch { /* storage blocked */ }
  document.cookie = `${KEY}=${v}; max-age=31536000; path=/; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
}
function load(src: string) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement('script'); s.async = true; s.src = src; s.crossOrigin = 'anonymous'; document.head.appendChild(s);
}
function apply(value: string, gaId: string, adsId: string, gtmId = '', pixelId = '') {
  const w = window as any;
  if ((value === 'all' || value === 'analytics') && gtmId && !w.__gtm) {
    w.__gtm = 1; w.dataLayer = w.dataLayer || []; w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    load(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`);
  }
  if (value === 'all' && pixelId && !w.fbq) {
    const f: any = function (...a: unknown[]) { f.callMethod ? f.callMethod(...a) : f.queue.push(a); };
    f.queue = []; f.loaded = true; f.version = '2.0'; w.fbq = f; w._fbq = f;
    f('init', pixelId); f('track', 'PageView');
    load('https://connect.facebook.net/en_US/fbevents.js');
  }
  if ((value === 'all' || value === 'analytics') && gaId) {
    const w = window as any; w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('js', new Date()); w.gtag('config', gaId);
    load(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
  }
  if (value === 'all' && adsId) { const w = window as any; (w.adsbygoogle = w.adsbygoogle || []).pauseAdRequests = 0; }
  if (value === 'all' && adsId) load(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsId)}`);
}
export default function ConsentBanner({ enabled, gaId, adsId, gtmId = '', pixelId = '' }: { enabled: boolean; gaId: string; adsId: string; gtmId?: string; pixelId?: string }) {
  const [open, setOpen] = useState(false);
  const [manage, setManage] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  useEffect(() => {
    const saved = readChoice();
    if (saved) apply(saved, gaId, adsId, gtmId, pixelId); else if (enabled) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener('consent-open', reopen);
    return () => window.removeEventListener('consent-open', reopen);
  }, [enabled, gaId, adsId, gtmId, pixelId]);
  const choose = (v: string) => { saveChoice(v); setOpen(false); apply(v, gaId, adsId, gtmId, pixelId); window.dispatchEvent(new Event('consent')); };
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
