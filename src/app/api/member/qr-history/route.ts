// QR history of the signed-in member: list (GET), add one (POST), delete one or all (DELETE).
import { allow, clientIp } from '@/lib/rate-limit';
import { currentMember } from '@/lib/member';
import { addEntry, clearEntries, cleanEntry, listEntries, removeEntry } from '@/lib/qr-history';

const bad = (error: string, status = 400) => Response.json({ error }, { status });
const body = async (req: Request) => { const b = await req.json().catch(() => null); return b && typeof b === 'object' ? (b as Record<string, unknown>) : null; };

export async function GET() {
  const m = await currentMember(); if (!m) return bad('Sign in first.', 401);
  const items = await listEntries(m.id);
  return Response.json({ items, total: items.length });
}
export async function POST(req: Request) {
  const m = await currentMember(); if (!m) return bad('Sign in first.', 401);
  if (!(await allow(`qr-history:${m.id}:${await clientIp()}`, 120, 3600))) return bad('Too many saves. Try again later.', 429);
  const e = cleanEntry(await body(req)); if (!e) return bad('Invalid entry.');
  return Response.json({ ok: true, id: await addEntry(m.id, e) });
}
export async function DELETE(req: Request) {
  const m = await currentMember(); if (!m) return bad('Sign in first.', 401);
  const b = await body(req); if (!b) return bad('Invalid request.');
  if (b.all === true) { await clearEntries(m.id); return Response.json({ ok: true }); }
  const id = Number(b.id);
  if (!Number.isInteger(id) || id <= 0) return bad('Invalid entry.');
  return (await removeEntry(m.id, id)) ? Response.json({ ok: true }) : bad('Entry not found.', 404);
}
