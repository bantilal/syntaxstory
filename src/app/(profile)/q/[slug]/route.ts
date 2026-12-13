import { NextResponse } from 'next/server';
import { bump, getProfile, linkHref } from '@/lib/link-hub';
import { isRealVisit } from '@/lib/bots';
import { abs } from '@/lib/seo';
import { appleHref, isAppleDevice } from '@/lib/map-location';

/** The address printed in every QR code. It counts the scan, then sends the visitor on. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug.toLowerCase();
  const p = await getProfile(slug);
  if (!p) return new NextResponse('Not found', { status: 404 });
  // Count people only: Google Lens / WhatsApp previews and robots also open this address.
  // Old: bump(slug, 'scan').catch(() => {}); // counted every preview robot as a scan
  if (isRealVisit(req.headers)) bump(slug, 'scan').catch(() => {});
  const direct = p.qr_mode !== 'page' ? p.links.find((l) => l.id === p.qr_mode) : null;
  const apple = direct?.kind === 'maps' && isAppleDevice(req.headers.get('user-agent') ?? '') ? appleHref(direct.value, direct.label || p.name) : null;
  const href = apple ?? (direct ? linkHref(direct.kind, direct.value) : null);
  // Always the public domain, never the internal host the server sees behind the CDN.
  // Old: NextResponse.redirect(href ?? new URL(`/u/${slug}/`, req.url), 307)
  const res = NextResponse.redirect(href ?? abs(`/u/${slug}/?src=qr`), 307);
  res.headers.set('cache-control', 'no-store');
  return res;
}
