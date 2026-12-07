'use client';
// An ad shown inside the "Generating..." panel of the QR tools. The ad unit comes from Admin, Ads.
import { useEffect, useState } from 'react';
import AdUnit from './AdUnit';

type Ad = { client: string; slot: string; format: string; layoutKey: string; device: string; size: string; mobileSize: string };
let cached: Promise<Ad | null> | null = null;
const load = () => (cached ??= fetch('/api/ads/?place=generate').then((r) => r.json()).then((j) => j.ad as Ad | null).catch(() => null));

export default function GenerateAd() {
  const [ad, setAd] = useState<Ad | null>(null);
  useEffect(() => { load().then(setAd); }, []);
  if (!ad) return null;
  const [w, h] = ad.size.split('x').map(Number), [mw, mh] = (ad.mobileSize || ad.size).split('x').map(Number);
  const style = { '--w': `${w}px`, '--h': `${h}px`, '--mw': `${mw}px`, '--mh': `${mh}px` } as React.CSSProperties;
  return <div className="ad-generate"><AdUnit client={ad.client} slot={ad.slot} format={ad.format} layoutKey={ad.layoutKey} device={ad.device} style={style} empty={null} /></div>;
}
