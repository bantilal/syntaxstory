import { allow, clientIp } from '@/lib/rate-limit';
import { currentMember } from '@/lib/member';
import { cleanProfile, countOwned, createProfile, memberPages, ownedProfile, removeProfile, saveProfile } from '@/lib/link-hub';

const MAX_PAGES = 5;
const bad = (error: string, status = 400) => Response.json({ error }, { status });
async function auth() { return currentMember(); }
const body = async (req: Request) => { const b = await req.json().catch(() => null); return b && typeof b === 'object' ? b : null; };

export async function GET() {
  const m = await auth(); if (!m) return bad('Sign in first.', 401);
  return Response.json({ member: m, pages: await memberPages(m.id), max: MAX_PAGES });
}
export async function POST(req: Request) {
  const m = await auth(); if (!m) return bad('Sign in first.', 401);
  const b = await body(req); if (!b) return bad('Invalid request.');
  const c = cleanProfile(b); if ('error' in c) return bad(c.error);
  if (await countOwned(m.id) >= MAX_PAGES) return bad(`You can have up to ${MAX_PAGES} pages.`);
  if (!(await allow(`page-new:${await clientIp()}`, 20, 3600))) return bad('Too many pages created. Try again later.', 429);
  return (await createProfile(c.value, m.id)) ? Response.json({ ok: true, slug: c.value.slug }) : bad('That page name is taken. Choose another.', 409);
}
export async function PUT(req: Request) {
  const m = await auth(); if (!m) return bad('Sign in first.', 401);
  const b = await body(req); if (!b) return bad('Invalid request.');
  if (!(await ownedProfile(m.id, String(b.slug ?? '').toLowerCase()))) return bad('Page not found.', 404);
  const c = cleanProfile(b); if ('error' in c) return bad(c.error);
  await saveProfile(c.value);
  return Response.json({ ok: true });
}
export async function DELETE(req: Request) {
  const m = await auth(); if (!m) return bad('Sign in first.', 401);
  const b = await body(req); if (!b) return bad('Invalid request.');
  const p = await ownedProfile(m.id, String(b.slug ?? '').toLowerCase());
  if (!p) return bad('Page not found.', 404);
  await removeProfile(p.slug);
  return Response.json({ ok: true });
}
