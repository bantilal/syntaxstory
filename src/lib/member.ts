// Sign-in for people who make link pages. Separate from the admin accounts.
import { cache } from 'react';
import { cookies } from 'next/headers';
import { resolveMx } from 'node:dns/promises';
import { q, one } from './db';
import { hashPassword, randomToken, safeEqual, sha256, verifyPassword } from './security';
import { emailKey, emailSyntaxOk, domainOf, isDisposable } from './email-check';
import { sendMail } from './mail';
import { codeEmail, noticeEmail, otpEmail, welcomeEmail, type NoticeKind } from './mail-template';
import { issueCode, useCode } from './auth-code';
import { getSettings } from './settings';
import { SITE_URL } from './seo';

const COOKIE = 'qtb_member', DAYS = 30;
export type Member = { id: number; name: string; email: string };

// Read once per request: the layout and the page share the same lookup.
export const currentMember = cache(async (): Promise<Member | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return (await one<Member>('select m.id, m.name, m.email from member_sessions s join members m on m.id=s.member_id where s.token_hash=$1 and s.expires_at>now() and m.verified and not m.blocked', [sha256(token)])) ?? null;
});
export async function startSession(memberId: number) {
  await q('update members set last_login=now() where id=$1', [memberId]);
  const token = randomToken(32);
  await q("insert into member_sessions (token_hash,member_id,expires_at) values ($1,$2, now() + make_interval(days => $3))", [sha256(token), memberId, DAYS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: DAYS * 86400 });
}
export async function endSession() {
  const jar = await cookies(), token = jar.get(COOKIE)?.value;
  if (token) await q('delete from member_sessions where token_hash=$1', [sha256(token)]);
  jar.delete(COOKIE);
}

/** A genuine address: valid shape, not a throw-away service, and its domain can receive mail. */
export async function checkEmail(email: string): Promise<string | null> {
  if (!emailSyntaxOk(email)) return 'Enter a full email address.';
  if (isDisposable(email)) return 'Temporary email addresses are not allowed. Use your real email.';
  try { if (!(await resolveMx(domainOf(email))).length) throw 0; } catch { return 'That email domain cannot receive mail. Check the spelling.'; }
  return null;
}
const newCode = () => String(Math.floor(100000 + Math.random() * 900000));
export async function sendCode(memberId: number, email: string) {
  const code = newCode();
  await q("update members set code_hash=$2, code_expires=now() + interval '15 minutes', code_tries=0 where id=$1", [memberId, sha256(code)]);
  const [m, s] = await Promise.all([one<{ name: string }>('select name from members where id=$1', [memberId]), getSettings()]);
  const mail = codeEmail(code, m?.name ?? '', s.site_name, SITE_URL);
  return sendMail(email, mail.subject, mail.text, mail.html);
}
export async function register(name: string, email: string, password: string): Promise<{ id: number } | { error: string }> {
  const key = emailKey(email), old = await one<{ id: number; verified: boolean }>('select id, verified from members where email_key=$1', [key]);
  if (old?.verified) return { error: 'An account with this email already exists. Sign in instead.' };
  const hash = hashPassword(password);
  if (old) { await q('update members set name=$2, password_hash=$3, email=$4 where id=$1', [old.id, name, hash, email]); return { id: old.id }; } // retry before verifying
  const row = await one<{ id: number }>('insert into members (name,email,email_key,password_hash) values ($1,$2,$3,$4) on conflict (email_key) do nothing returning id', [name, email, key, hash]);
  return row ? { id: row.id } : { error: 'An account with this email already exists. Sign in instead.' };
}
/** A failed welcome mail must never stop the sign-up.  */
async function welcome(memberId: number) {
  try {
    const [m, s] = await Promise.all([one<{ name: string; email: string }>('select name, email from members where id=$1', [memberId]), getSettings()]);
    if (!m) return;
    const mail = welcomeEmail(m.name, s.site_name, SITE_URL);
    await sendMail(m.email, mail.subject, mail.text, mail.html);
  } catch (e) { console.error('[mail] welcome email failed:', (e as Error).message); }
}
export async function verifyCode(email: string, code: string): Promise<{ id: number } | { error: string }> {
  const m = await one<{ id: number; code_hash: string; code_expires: Date | null; code_tries: number; verified: boolean }>('select id, code_hash, code_expires, code_tries, verified from members where email_key=$1', [emailKey(email)]);
  if (!m || !m.code_hash) return { error: 'No pending sign-up for this email.' };
  if (m.code_tries >= 5 || !m.code_expires || new Date(m.code_expires) < new Date()) return { error: 'This code has expired. Ask for a new one.' };
  await q('update members set code_tries=code_tries+1 where id=$1', [m.id]);
  if (!safeEqual(sha256(code.trim()), m.code_hash)) return { error: 'That code is wrong.' };
  await q("update members set verified=true, code_hash='', code_expires=null where id=$1", [m.id]);
  await welcome(m.id);
  return { id: m.id };
}
const tell = async (email: string, name: string, kind: NoticeKind) => {
  const s = await getSettings(), m = noticeEmail(kind, name, s.site_name, SITE_URL, `${SITE_URL}/account/`);
  await sendMail(email, m.subject, m.text, m.html);
};
/** Password reset code. Goes only to the address the person signed up with. Quiet if there is no such account. */
export async function sendReset(email: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const m = await one<{ id: number; name: string; email: string; verified: boolean; blocked: boolean }>('select id, name, email, verified, blocked from members where email_key=$1', [emailKey(email)]);
  if (!m || !m.verified || m.blocked) return { ok: true }; // same answer, so addresses cannot be guessed
  const s = await getSettings(), mail = otpEmail('reset', await issueCode('member-reset', m.id), m.name, s.site_name, SITE_URL);
  return sendMail(m.email, mail.subject, mail.text, mail.html);
}
export async function resetPassword(email: string, code: string, password: string): Promise<{ ok: true } | { error: string }> {
  const m = await one<{ id: number; name: string; email: string; blocked: boolean }>('select id, name, email, blocked from members where email_key=$1 and verified', [emailKey(email)]);
  const r = m && !m.blocked ? await useCode('member-reset', m.id, code) : { ok: false as const, error: 'This code has expired. Ask for a new one.' };
  if (!m || !r.ok) return { error: r.ok ? 'Something went wrong.' : r.error };
  await q('update members set password_hash=$2 where id=$1', [m.id, hashPassword(password)]);
  await q('delete from member_sessions where member_id=$1', [m.id]); // sign out every other device
  await tell(m.email, m.name, 'password-reset');
  return { ok: true };
}
export async function changePassword(memberId: number, current: string, next: string): Promise<{ ok: true } | { error: string }> {
  const m = await one<{ name: string; email: string; password_hash: string }>('select name, email, password_hash from members where id=$1', [memberId]);
  if (!m || !verifyPassword(current, m.password_hash)) return { error: 'Your current password is wrong.' };
  await q('update members set password_hash=$2 where id=$1', [memberId, hashPassword(next)]);
  await tell(m.email, m.name, 'password-changed');
  return { ok: true };
}
export async function login(email: string, password: string): Promise<{ id: number } | { error: string; unverified?: boolean }> {
  const m = await one<{ id: number; password_hash: string; verified: boolean; blocked: boolean }>('select id, password_hash, verified, blocked from members where email_key=$1', [emailKey(email)]);
  if (!m || !verifyPassword(password, m.password_hash)) return { error: 'Email or password is wrong.' };
  if (m.blocked) return { error: 'This account has been blocked. Contact us if you think this is a mistake.' };
  if (!m.verified) return { error: 'Verify your email first. We can send a new code.', unverified: true };
  return { id: m.id };
}
