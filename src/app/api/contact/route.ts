import { q } from '@/lib/db';
import { allow, clientIp } from '@/lib/rate-limit';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return Response.json({ error: 'Invalid request.' }, { status: 400 });
  if (body.website) return Response.json({ ok: true }); // honeypot
  const name = String(body.name || '').trim(), email = String(body.email || '').trim(), message = String(body.message || '').trim();
  if (!name || name.length > 80) return Response.json({ error: 'Enter your name.' }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) return Response.json({ error: 'Enter a full email address.' }, { status: 400 });
  if (message.length < 10 || message.length > 4000) return Response.json({ error: 'Write a message of 10 to 4000 characters.' }, { status: 400 });
  if (!(await allow(`contact:${await clientIp()}`, 5, 3600))) return Response.json({ error: 'Too many messages. Try again later.' }, { status: 429 });
  await q('insert into messages (name,email,body) values ($1,$2,$3)', [name, email, message]);
  return Response.json({ ok: true });
}
