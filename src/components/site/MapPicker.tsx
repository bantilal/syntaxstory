'use client';
// Set an exact map spot: paste a map link, type latitude and longitude, or use the phone's location.
import { useEffect, useState } from 'react';
import Icon from '../ui/Icon';
import { coordsOf, formatLatLng, mapHref, parseLatLng, shortMapLink } from '@/lib/map-location';

export default function MapPicker({ id, value, onPick, showLink = false }: { id: string; value: string; onPick: (v: string) => void; showLink?: boolean }) {
  const [lat, setLat] = useState(''), [lng, setLng] = useState(''), [busy, setBusy] = useState(false), [note, setNote] = useState('');
  useEffect(() => { // show the coordinates found in the value, without rewriting what is being typed
    const c = coordsOf(value);
    if (!c) { if (shortMapLink(value)) { setLat(''); setLng(''); } return; }
    setLat((x) => (x !== '' && Number(x) === c.lat ? x : String(c.lat)));
    setLng((x) => (x !== '' && Number(x) === c.lng ? x : String(c.lng)));
  }, [value]);

  function typed(a: string, b: string) {
    setLat(a); setLng(b); setNote('');
    const c = a.trim() && b.trim() ? parseLatLng(`${a}, ${b}`) : null;
    if (c) onPick(formatLatLng(c));
    else if (a.trim() && b.trim()) setNote('Latitude is -90 to 90 and longitude is -180 to 180.');
  }
  function locate() {
    if (!navigator.geolocation) { setNote('This browser cannot read your location.'); return; }
    setBusy(true); setNote('');
    navigator.geolocation.getCurrentPosition(
      (p) => { setBusy(false); onPick(formatLatLng({ lat: Number(p.coords.latitude.toFixed(6)), lng: Number(p.coords.longitude.toFixed(6)) })); setNote('Added your current location. Check it on the map.'); },
      () => { setBusy(false); setNote('Location was not allowed. Paste a map link or type the numbers.'); },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }
  async function read() {
    setBusy(true); setNote('');
    try {
      const r = await fetch('/api/map/resolve/', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: value }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setLat(String(j.lat)); setLng(String(j.lng)); setNote('Coordinates found in your link.');
      // The QR tool needs the numbers; a link page keeps the link, which opens the exact place listing.
      if (showLink) onPick(formatLatLng(j));
    } catch (e) { setNote((e as Error).message || 'Could not read the link.'); }
    setBusy(false);
  }
  const href = value.trim() ? mapHref(value) : null;
  return (
    <div className="mappick">
      {showLink && <div className="field"><label htmlFor={`${id}-link`}>Paste a Google Maps or Apple Maps link <span className="muted small">(optional)</span></label>
        <input id={`${id}-link`} className="input" autoComplete="off" maxLength={600} placeholder="https://maps.app.goo.gl/..." value={parseLatLng(value) ? '' : value} onChange={(e) => onPick(e.target.value)} /></div>}
      <div className="pair">
        <div className="field"><label htmlFor={`${id}-lat`}>Latitude</label><input id={`${id}-lat`} className="input nums" autoComplete="off" inputMode="decimal" placeholder="28.6139" value={lat} onChange={(e) => typed(e.target.value, lng)} /></div>
        <div className="field"><label htmlFor={`${id}-lng`}>Longitude</label><input id={`${id}-lng`} className="input nums" autoComplete="off" inputMode="decimal" placeholder="77.2090" value={lng} onChange={(e) => typed(lat, e.target.value)} /></div>
      </div>
      <div className="actions">
        <button type="button" className="btn sm" disabled={busy} onClick={locate}><Icon name="home" size={14} /> Use my location</button>
        {shortMapLink(value) && <button type="button" className="btn sm" disabled={busy} onClick={read}><Icon name="search" size={14} /> Get latitude and longitude</button>}
        {href && <a className="btn sm" href={href} target="_blank" rel="noopener noreferrer"><Icon name="right" size={14} /> Check on map</a>}
      </div>
      {note && <p className="small muted" role="status">{note}</p>}
    </div>
  );
}
