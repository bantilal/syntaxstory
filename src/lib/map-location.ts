// Map locations: read latitude and longitude from typed text or a map link, and build the address
// that opens the place. Pure code, shared by the browser and the server.
export type LatLng = { lat: number; lng: number };

const NUM = '(-?\\d{1,3}(?:\\.\\d+)?)';
const valid = (lat: number, lng: number): LatLng | null => (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null);
export const formatLatLng = (c: LatLng) => `${c.lat}, ${c.lng}`;

/** "28.6139, 77.2090" typed or pasted by hand. */
export function parseLatLng(text: string): LatLng | null {
  const m = text.trim().match(new RegExp(`^${NUM}\\s*[, ]\\s*${NUM}$`));
  return m ? valid(Number(m[1]), Number(m[2])) : null;
}

/** A share message often has a name before the link, so take the link out of it. */
const firstLink = (v: string) => v.match(/https?:\/\/\S+/i)?.[0] ?? v.trim();
const GOOGLE = /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/i;
/** The link as a safe https address, only if it belongs to a known map service. */
export function mapUrl(value: string): URL | null {
  const v = firstLink(value);
  if (!v || /\s/.test(v)) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    if (!/^https?:$/.test(u.protocol) || u.username || u.port) return null;
    u.protocol = 'https:';
    const h = u.hostname.toLowerCase(), maps = u.pathname.startsWith('/maps');
    const known = h === 'maps.app.goo.gl' || (h === 'goo.gl' && maps) || /^maps\.google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(h)
      || (GOOGLE.test(h) && maps) || h === 'maps.apple.com' || h === 'maps.apple' || h === 'www.openstreetmap.org' || h === 'openstreetmap.org';
    return known ? u : null;
  } catch { return null; }
}
/** Short share links hide the coordinates; they must be opened once to read them. */
export const shortMapLink = (value: string): URL | null => {
  const u = mapUrl(value);
  return u && (u.hostname === 'maps.app.goo.gl' || u.hostname === 'goo.gl') ? u : null;
};

/** Coordinates written inside a full map link, most exact first. */
export function coordsFromLink(value: string): LatLng | null {
  const u = mapUrl(value);
  if (!u) return null;
  let s = u.href;
  try { s = decodeURIComponent(s); } catch { /* keep as it is */ }
  const patterns = [
    `!3d${NUM}!4d${NUM}`, // the pinned place in a Google Maps link
    `[?&](?:q|query|ll|sll|destination|daddr|center|coordinate)=(?:loc:)?${NUM},[+ ]*${NUM}`,
    `/(?:search|place|dir)/${NUM},[+ ]*${NUM}`,
    `@${NUM},${NUM}`, // the middle of the screen
    `[?&]mlat=${NUM}&mlon=${NUM}`,
    `#map=\\d+/${NUM}/${NUM}`,
  ];
  for (const p of patterns) {
    const m = s.match(new RegExp(p));
    const c = m && valid(Number(m[1]), Number(m[2]));
    if (c) return c;
  }
  return null;
}
export const coordsOf = (value: string) => parseLatLng(value) ?? coordsFromLink(value);

const google = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
/** The address that opens this location on Android, iPhone, Windows and Mac. */
export function mapHref(value: string): string | null {
  const v = value.trim();
  const exact = parseLatLng(v);
  if (exact) return google(`${exact.lat},${exact.lng}`);
  const u = mapUrl(v);
  if (u) {
    // An Apple Maps link only opens well on Apple devices, so everyone else gets the same spot on Google Maps.
    const c = u.hostname.startsWith('maps.apple') ? coordsFromLink(v) : null;
    return c ? google(`${c.lat},${c.lng}`) : u.toString();
  }
  if (/:\/\//.test(v)) return null; // some other website, not a map
  return v ? google(v) : null; // a shop name or street address
}
export const isAppleDevice = (userAgent: string) => /iPhone|iPad|iPod|Macintosh/.test(userAgent);
/** Apple Maps for Apple devices, when we know the exact spot. Otherwise null and the normal address is used. */
export function appleHref(value: string, label = 'Location'): string | null {
  const c = parseLatLng(value);
  if (c) return `https://maps.apple.com/?ll=${c.lat},${c.lng}&q=${encodeURIComponent(label)}`;
  const u = mapUrl(value);
  return u && u.hostname.startsWith('maps.apple') ? u.toString() : null;
}
