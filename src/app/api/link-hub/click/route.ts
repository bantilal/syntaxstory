import { allow, clientIp } from '@/lib/rate-limit';
import { countClick } from '@/lib/link-hub';

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b.slug !== 'string' || typeof b.id !== 'string') return Response.json({ ok: false }, { status: 400 });
  if (await allow(`hub-click:${await clientIp()}`, 120, 3600)) await countClick(b.slug.toLowerCase().slice(0, 40), b.id);
  return Response.json({ ok: true });
}
