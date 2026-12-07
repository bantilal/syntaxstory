// Server-side sessions for the admin. Role matrix matches the design (page 28).
import { cache } from 'react';
import { cookies } from 'next/headers';
import { after } from 'next/server';
import { forget, memo } from './cache';
import { redirect } from 'next/navigation';
import { q, one } from './db';
import { randomToken, sha256 } from './security';

export type Role = 'owner' | 'editor' | 'seo';
export type Area = 'content' | 'seo' | 'ads' | 'users' | 'settings';
export const ROLE_NAMES: Record<Role, string> = { owner: 'Owner', editor: 'Editor', seo: 'SEO helper' };
export const PERMISSIONS: Record<Area, Role[]> = { content: ['owner', 'editor'], seo: ['owner', 'editor', 'seo'], ads: ['owner'], users: ['owner'], settings: ['owner'] };
export const can = (role: Role, area: Area) => PERMISSIONS[area].includes(role);

export type User = { id: number; name: string; email: string; role: Role; totp_enabled: boolean; totp_secret: string; verified: boolean; recovery_email: string };
const COOKIE = 'admin_session';

export async function createSession(userId: number, verified: boolean, keep: boolean) {
  const token = randomToken();
  const days = keep ? 30 : 1;
  await q('delete from sessions where expires_at < now()');
  await q('insert into sessions (token_hash,user_id,verified,expires_at) values ($1,$2,$3, now() + make_interval(days => $4))', [sha256(token), userId, verified, days]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE === '1' || (process.env.SITE_URL || '').startsWith('https') && process.env.NODE_ENV === 'production', path: '/', maxAge: keep ? days * 86400 : undefined });
}
async function sessionHash() {
  const t = (await cookies()).get(COOKIE)?.value;
  return t ? sha256(t) : '';
}
// The signed-in user is read once per request and kept for a short time, so each click
// does not wait on the database. Any change to accounts or sessions clears it.
export const currentSession = cache(async () => {
  const hash = await sessionHash();
  if (!hash) return undefined;
  return memo(`session:${hash}`, () => one<User>('select u.*, s.verified from sessions s join users u on u.id=s.user_id where s.token_hash=$1 and s.expires_at>now()', [hash]), 30_000);
});
export const forgetSessions = () => forget('session:');
export async function verifySession() { await q('update sessions set verified=true where token_hash=$1', [await sessionHash()]); forgetSessions(); }
export async function destroySession() {
  await q('delete from sessions where token_hash=$1', [await sessionHash()]);
  forgetSessions();
  (await cookies()).delete(COOKIE);
}
export async function requireUser(area?: Area): Promise<User> {
  const user = await currentSession();
  if (!user) redirect('/admin/login/');
  if (!user.verified) redirect('/admin/login/verify/');
  if (area && !can(user.role, area)) redirect('/admin/dashboard/?denied=1');
  return user;
}
/** Writes the audit row after the response is sent, so the click does not wait for it. */
export async function audit(userId: number, area: string, action: string, target = '', badge = '') {
  const write = () => q('insert into audit_log (user_id,area,action,target,badge) values ($1,$2,$3,$4,$5)', [userId, area, action, target, badge]).then(() => undefined, (e) => console.error('audit log', e));
  try { after(write); } catch { await write(); }
}
