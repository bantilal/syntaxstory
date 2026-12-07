'use client';
// Real AdSense unit. Loads only after consent. The box and label show once Google fills the ad;
// if there is no ad (unfilled or blocked) nothing is left behind.
import { useEffect, useRef, useState } from 'react';
import { readChoice } from './ConsentBanner';

export default function AdUnit({ client, slot, style, empty }: { client: string; slot: string; style: React.CSSProperties; empty: React.ReactNode }) {
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<'loading' | 'filled' | 'none'>('loading');
  const ins = useRef<HTMLModElement>(null);
  useEffect(() => {
    const check = () => setConsent(readChoice() === 'all');
    check(); window.addEventListener('consent', check);
    return () => window.removeEventListener('consent', check);
  }, []);
  useEffect(() => {
    const el = ins.current;
    if (!consent || !el) return;
    const read = () => {
      const status = el.getAttribute('data-ad-status');
      if (status) { clearTimeout(giveUp); setState(status === 'filled' ? 'filled' : 'none'); }
    };
    const watcher = new MutationObserver(read);
    watcher.observe(el, { attributes: true, attributeFilter: ['data-ad-status'] });
    const giveUp = setTimeout(() => setState('none'), 8000);
    if (!el.getAttribute('data-adsbygoogle-status')) {
      try { const w = window as any; (w.adsbygoogle = w.adsbygoogle || []).push({}); } catch { setState('none'); }
    }
    read();
    return () => { watcher.disconnect(); clearTimeout(giveUp); };
  }, [consent]);
  if (!consent || state === 'none') return <>{empty}</>;
  return (
    <aside className={state === 'filled' ? 'ad flat' : 'ad'} style={style} aria-label="Advertisement">
      <strong style={{ visibility: state === 'filled' ? 'visible' : 'hidden' }}>Advertisement</strong>
      <ins ref={ins} className="adsbygoogle" style={{ display: 'block', width: '100%', flex: 1 }} data-ad-client={client} data-ad-slot={slot} />
    </aside>
  );
}
