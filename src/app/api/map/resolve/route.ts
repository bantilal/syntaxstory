// Reads latitude and longitude from a short map link (maps.app.goo.gl/...). The browser cannot follow
// these itself. Only known map addresses are requested, and only the redirect address is read.
import { allow, clientIp } from '@/lib/rate-limit';
import { coordsFromLink, mapUrl, shortMapLink } from '@/lib/map-location';

const bad = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  let url = shortMapLink(String(body?.url ?? '').slice(0, 600));
  if (!url) return bad('Paste a Google Maps share link.');
  if (!(await allow(`map:${await clientIp()}`, 30, 3600))) return bad('Too many tries. Please wait a while.', 429);
  try {
    for (let hop = 0; hop < 4 && url; hop++) {
      const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
      const location = res.headers.get('location');
      if (!location) break;
      let next = new URL(location, url);
      // Some countries are sent to a consent page first; the real address is in "continue".
      if (next.hostname === 'consent.google.com') next = new URL(next.searchParams.get('continue') ?? '', url);
      const c = coordsFromLink(next.href);
      if (c) return Response.json(c);
      url = mapUrl(next.href);
    }
  } catch { /* the message below covers timeouts and network errors */ }
  return bad('No coordinates found in this link. The link itself will still open the place.', 404);
}
