'use client';
import { useEffect, useState } from 'react';

export default function AdUnit({ client, slot }: { client: string; slot: string }) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const check = () => setOk(localStorage.getItem('consent') === 'all');
    check(); window.addEventListener('consent', check);
    return () => window.removeEventListener('consent', check);
  }, []);
  useEffect(() => { if (ok) { const w = window as any; (w.adsbygoogle = w.adsbygoogle || []).push({}); } }, [ok]);
  if (!ok) return null;
  return <ins className="adsbygoogle" style={{ display: 'block', width: '100%', flex: 1 }} data-ad-client={client} data-ad-slot={slot} />;
}
