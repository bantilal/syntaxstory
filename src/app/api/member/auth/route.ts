import { allow, clientIp } from '@/lib/rate-limit';
import { changePassword, checkEmail, currentMember, endSession, login, register, resetPassword, sendCode, sendReset, startSession, verifyCode } from '@/lib/member';
import { emailKey } from '@/lib/email-check';
import { one } from '@/lib/db';

const bad = (error: string, status = 400, extra: object = {}) => Response.json({ error, ...extra }, { status });

export async function GET() { return Response.json({ member: await currentMember() }); }

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') return bad('Invalid request.');
  const ip = await clientIp(), action = String(b.action), email = String(b.email ?? '').trim().toLowerCase(), password = String(b.password ?? '');
  if (action === 'logout') { await endSession(); return Response.json({ ok: true }); }
  if (!(await allow(`member:${action}:${ip}`, action === 'login' ? 10 : 6, action === 'login' ? 900 : 3600))) return bad('Too many tries. Please wait a while.', 429);

  if (action === 'signup') {
    const name = String(b.name ?? '').trim().slice(0, 60);
    if (!name) return bad('Enter your name.');
    if (password.length < 8 || password.length > 100) return bad('Use a password of 8 or more characters.');
    const problem = await checkEmail(email); if (problem) return bad(problem);
    const r = await register(name, email, password); if ('error' in r) return bad(r.error, 409);
    const sent = await sendCode(r.id, email); if (!sent.ok) return bad(sent.error, 503);
    return Response.json({ ok: true, verify: true });
  }
  if (action === 'resend') {
    const m = await one<{ id: number; verified: boolean }>('select id, verified from members where email_key=$1', [emailKey(email)]);
    if (m && !m.verified) { const sent = await sendCode(m.id, email); if (!sent.ok) return bad(sent.error, 503); }
    return Response.json({ ok: true }); // same answer either way, so addresses cannot be guessed
  }
  if (action === 'verify') {
    const r = await verifyCode(email, String(b.code ?? '')); if ('error' in r) return bad(r.error);
    await startSession(r.id);
    return Response.json({ ok: true });
  }
  if (action === 'login') {
    const r = await login(email, password); if ('error' in r) return bad(r.error, 401, { unverified: r.unverified });
    await startSession(r.id);
    return Response.json({ ok: true });
  }
  if (action === 'forgot') {
    if (!(await allow(`member:forgot:${emailKey(email)}`, 3, 3600))) return bad('Too many tries. Please wait a while.', 429);
    const sent = await sendReset(email); if (!sent.ok) return bad(sent.error, 503);
    return Response.json({ ok: true }); // same answer for any address
  }
  if (action === 'reset') {
    if (password.length < 8 || password.length > 100) return bad('Use a password of 8 or more characters.');
    const r = await resetPassword(email, String(b.code ?? ''), password); if ('error' in r) return bad(r.error);
    return Response.json({ ok: true });
  }
  if (action === 'change-password') {
    const me = await currentMember(); if (!me) return bad('Please sign in again.', 401);
    const next = String(b.next ?? '');
    if (next.length < 8 || next.length > 100) return bad('Use a new password of 8 or more characters.');
    const r = await changePassword(me.id, String(b.current ?? ''), next); if ('error' in r) return bad(r.error);
    return Response.json({ ok: true });
  }
  return bad('Unknown action.');
}
