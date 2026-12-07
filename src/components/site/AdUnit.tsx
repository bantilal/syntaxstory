'use client';
// Real AdSense unit. Loads only after consent. The box and label show once Google fills the ad;
// if there is no ad (unfilled or blocked) nothing is left behind.
import { useEffect, useRef, useState } from 'react';
import { readChoice } from './ConsentBanner';

export default function AdUnit({ client, slot, style, empty, format = 'display', layoutKey = '', device = 'all' }: { client: string; slot: string; style: React.CSSProperties; empty: React.ReactNode; format?: string; layoutKey?: string; device?: string }) {
  const [consent, setConsent] = useState(false);
  // Mobile and desktop units wait for the screen size, so a hidden unit never asks Google for an ad.
  const [fits, setFits] = useState(device === 'all');
  useEffect(() => {
    if (device === 'all') return;
    const mq = matchMedia('(max-width: 700px)');
    const check = () => setFits(device === 'mobile' ? mq.matches : !mq.matches);
    check(); mq.addEventListener('change', check);
    return () => mq.removeEventListener('change', check);
  }, [device]);
  const [state, setState] = useState<'loading' | 'filled' | 'none'>('loading');
  const ins = useRef<HTMLModElement>(null);
  useEffect(() => {
    const check = () => setConsent(readChoice() === 'all');
    check(); window.addEventListener('consent', check);
    return () => window.removeEventListener('consent', check);
  }, []);
  useEffect(() => {
    const el = ins.current;
    if (!consent || !fits || !el) return;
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
  }, [consent, fits]);
  if (!fits) return null;
  if (!consent || state === 'none') return <>{empty}</>;
  const auto = format !== 'display';
  const attrs: Record<string, string> = format === 'in-article' ? { 'data-ad-format': 'fluid', 'data-ad-layout': 'in-article' } : format === 'multiplex' ? { 'data-ad-format': 'autorelaxed' } : format === 'in-feed' ? { 'data-ad-format': 'fluid', 'data-ad-layout-key': layoutKey } : {};
  return (
    <aside className={`ad${state === 'filled' ? ' flat' : ''}${auto ? ' auto' : ''}`} style={style} aria-label="Advertisement">
      <strong style={{ visibility: state === 'filled' ? 'visible' : 'hidden' }}>Advertisement</strong>
      <ins ref={ins} className="adsbygoogle" style={auto ? { display: 'block', width: '100%', textAlign: 'center' } : { display: 'block', width: '100%', flex: 1 }} data-ad-client={client} data-ad-slot={slot} {...attrs} />
    </aside>
  );
}
