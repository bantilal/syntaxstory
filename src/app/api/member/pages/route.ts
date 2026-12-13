import { allow, clientIp } from '@/lib/rate-limit';
import { currentMember } from '@/lib/member';
import { cleanProfile, countOwned, createProfile, memberPages, ownedProfile, removeProfile, saveProfile } from '@/lib/link-hub';
import { sendMail } from '@/lib/mail';
import { pageReadyEmail } from '@/lib/mail-template';
import { getSettings } from '@/lib/settings';
import { SITE_URL } from '@/lib/seo';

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
  if (!(await createProfile(c.value, m.id))) return bad('That page name is taken. Choose another.', 409);
  await tellPageReady(m, c.value.name, c.value.slug);
  return Response.json({ ok: true, slug: c.value.slug });
}
/** At most 5 of these a day. A mail problem must never undo a saved page. */
async function tellPageReady(m: { id: number; name: string; email: string }, title: string, slug: string) {
  try {
    if (!(await allow(`page-mail:${m.id}`, 5, 86400))) return;
    const mail = pageReadyEmail(m.name, title, slug, (await getSettings()).site_name, SITE_URL);
    await sendMail(m.email, mail.subject, mail.text, mail.html);
  } catch (e) { console.error('[mail] page-ready email failed:', (e as Error).message); }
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
