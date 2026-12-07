import { NextResponse } from 'next/server';
import { bump, getProfile, linkHref } from '@/lib/link-hub';

/** The address printed in every QR code. It counts the scan, then sends the visitor on. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug.toLowerCase();
  const p = await getProfile(slug);
  if (!p) return new NextResponse('Not found', { status: 404 });
  bump(slug, 'scan').catch(() => {});
  const direct = p.qr_mode !== 'page' ? p.links.find((l) => l.id === p.qr_mode) : null;
  const href = direct ? linkHref(direct.kind, direct.value) : null;
  const res = NextResponse.redirect(href ?? new URL(`/u/${slug}/`, req.url), 307);
  res.headers.set('cache-control', 'no-store');
  return res;
}
