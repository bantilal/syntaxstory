'use server';
// Every admin change goes through here. Each action checks the role first and writes the audit log.
import { revalidatePath } from 'next/cache';
import { bust } from '@/lib/cache';
import { redirect } from 'next/navigation';
import { q, one } from '@/lib/db';
import { audit, createSession, currentSession, destroySession, forgetSessions, requireUser, verifySession, type Role } from '@/lib/auth';
import { allow, clientIp } from '@/lib/rate-limit';
import { hashPassword, newTotpSecret, randomToken, safeEqual, sha256, verifyPassword, verifyTotp } from '@/lib/security';
import { DEFAULTS, getSettings, setSetting, type Settings } from '@/lib/settings';
import { slugify } from '@/lib/format';
import { isComponentKey } from '@/collections/admin';
import { sendMail, testMail } from '@/lib/mail';
import { setConfig } from '@/lib/config-store';
import { noticeEmail, otpEmail, type NoticeKind } from '@/lib/mail-template';
import { parsePromos } from '@/lib/float-promos';
import { issueCode, useCode } from '@/lib/auth-code';
import { SITE_URL } from '@/lib/seo';
import { DEVICES, FORMATS, PLACES, isSize } from '@/lib/ad-places';

export type State = { ok?: string; error?: string; codes?: string[]; password?: string } | null;

const str = (f: FormData, k: string, max = 300) => String(f.get(k) ?? '').trim().slice(0, max);
const long = (f: FormData, k: string) => String(f.get(k) ?? '').replace(/\r/g, '').slice(0, 60000);
const int = (f: FormData, k: string) => { const n = Number(f.get(k)); return Number.isInteger(n) ? n : 0; };
const refresh = () => { bust(); revalidatePath('/', 'layout'); };
/** Redirect back with a toast message. */
function back(path: string, ok: string, error = ''): never {
  refresh();
  redirect(`${path}${path.includes('?') ? '&' : '?'}${error ? 'err' : 'ok'}=${encodeURIComponent(error || ok)}`);
}
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

/* ---------- sign in ---------- */
export async function setupOwner(_: State, f: FormData): Promise<State> {
  if (await one('select 1 from users limit 1')) return { error: 'Setup is already done. Sign in instead.' };
  if (process.env.NODE_ENV === 'production') {
    const token = process.env.SETUP_TOKEN;
    if (!token || !safeEqual(str(f, 'token'), token)) return { error: 'Wrong setup token. Set SETUP_TOKEN on the server.' };
  }
  const name = str(f, 'name', 60), email = str(f, 'email', 120).toLowerCase(), password = String(f.get('password') ?? '');
  if (!name || !emailOk(email)) return { error: 'Enter your name and a full email address.' };
  if (password.length < 10) return { error: 'Use a password of at least 10 characters.' };
  const [u] = await q("insert into users (name,email,password_hash,role,last_login) values ($1,$2,$3,'owner',now()) returning id", [name, email, hashPassword(password)]);
  await createSession(u.id, true, false);
  await audit(u.id, 'users', 'Created owner account', email, 'Owner');
  redirect('/admin/dashboard/');
}

export async function login(_: State, f: FormData): Promise<State> {
  const email = str(f, 'email', 120).toLowerCase(), password = String(f.get('password') ?? '');
  if (!(await allow(`login:${await clientIp()}`, 10, 900)) || !(await allow(`login:${email}`, 8, 900))) return { error: 'Too many attempts. Try again in 15 minutes.' };
  const user = await one('select id, password_hash, totp_enabled from users where email=$1', [email]);
  // Same message for a wrong email or a wrong password.
  if (!user || !verifyPassword(password, user.password_hash)) return { error: 'Wrong email or password.' };
  await createSession(user.id, !user.totp_enabled, f.get('keep') === 'on');
  if (user.totp_enabled) redirect('/admin/login/verify/');
  await q('update users set last_login=now() where id=$1', [user.id]);
  redirect('/admin/dashboard/');
}

export async function verifyCode(_: State, f: FormData): Promise<State> {
  const user = await currentSession();
  if (!user) redirect('/admin/login/');
  if (!(await allow(`otp:${user.id}`, 8, 900))) return { error: 'Too many attempts. Try again in 15 minutes.' };
  const code = str(f, 'code', 40).replace(/\s/g, '');
  let good = /^\d{6}$/.test(code) && verifyTotp(user.totp_secret, code);
  if (!good && code) {
    const row = await one('select recovery_codes from users where id=$1', [user.id]);
    const codes: string[] = row.recovery_codes.split(',').filter(Boolean);
    if (codes.includes(sha256(code))) {
      good = true;
      await q('update users set recovery_codes=$1 where id=$2', [codes.filter((c) => c !== sha256(code)).join(','), user.id]);
    }
  }
  if (!good) return { error: 'That code is not correct.' };
  await verifySession();
  await q('update users set last_login=now() where id=$1', [user.id]);
  redirect('/admin/dashboard/');
}

export async function logout() { await destroySession(); redirect('/admin/login/'); }

/* ---------- own security ---------- */
export async function startTotp() {
  const user = await requireUser();
  if (!user.totp_enabled) await q('update users set totp_secret=$1 where id=$2', [newTotpSecret(), user.id]);
  forgetSessions();
  redirect('/admin/security/');
}
export async function enableTotp(_: State, f: FormData): Promise<State> {
  const user = await requireUser();
  if (!user.totp_secret || !verifyTotp(user.totp_secret, str(f, 'code', 6))) return { error: 'That code is not correct.' };
  const codes = Array.from({ length: 8 }, () => randomToken(7));
  await q('update users set totp_enabled=true, recovery_codes=$1 where id=$2', [codes.map(sha256).join(','), user.id]);
  forgetSessions();
  await audit(user.id, 'users', 'Turned on 2-step login', user.email);
  return { ok: '2-step login is on. Save these recovery codes now; they are shown once.', codes };
}
export async function changePassword(_: State, f: FormData): Promise<State> {
  const user = await requireUser();
  const row = await one('select password_hash from users where id=$1', [user.id]);
  if (!verifyPassword(String(f.get('current') ?? ''), row.password_hash)) return { error: 'Current password is wrong.' };
  const next = String(f.get('next') ?? '');
  if (next.length < 10) return { error: 'Use at least 10 characters.' };
  await q('update users set password_hash=$1 where id=$2', [hashPassword(next), user.id]);
  await audit(user.id, 'users', 'Changed own password', user.email);
  await notify(user, 'password-changed');
  return { ok: 'Password changed. We sent a note to your email.' };
}

/* ---------- forgot password and recovery email ---------- */
type Who = { id: number; name: string; email: string; recovery_email?: string };
/** Where an admin's codes go: the personal recovery email if one is confirmed, else the account email. */
const inbox = (u: Who) => u.recovery_email || u.email;
async function notify(u: Who, kind: NoticeKind) {
  const s = await getSettings(), m = noticeEmail(kind, u.name, s.site_name, SITE_URL, `${SITE_URL}/admin/forgot/`);
  for (const to of new Set([u.email, u.recovery_email].filter(Boolean) as string[])) await sendMail(to, m.subject, m.text, m.html);
}
export async function requestAdminReset(_: State, f: FormData): Promise<State> {
  const email = str(f, 'email', 120).toLowerCase();
  if (!emailOk(email)) return { error: 'Enter your admin email address.' };
  if (!(await allow(`areset:${await clientIp()}`, 5, 3600)) || !(await allow(`areset:${email}`, 3, 3600))) return { error: 'Too many tries. Please wait an hour.' };
  const user = await one<Who>('select id, name, email, recovery_email from users where email=$1', [email]);
  if (user) {
    const s = await getSettings(), mail = otpEmail('admin-reset', await issueCode('admin-reset', user.id), user.name, s.site_name, SITE_URL);
    const sent = await sendMail(inbox(user), mail.subject, mail.text, mail.html);
    if (!sent.ok) return { error: sent.error };
  }
  return { ok: 'If that admin account exists, a 6 digit code was sent to its recovery email.' }; // same answer either way
}
export async function resetAdminPassword(_: State, f: FormData): Promise<State> {
  const email = str(f, 'email', 120).toLowerCase(), next = String(f.get('next') ?? '');
  if (!(await allow(`areset2:${await clientIp()}`, 12, 3600))) return { error: 'Too many tries. Please wait an hour.' };
  if (next.length < 10) return { error: 'Use a password of at least 10 characters.' };
  const user = await one<Who>('select id, name, email, recovery_email from users where email=$1', [email]);
  const r = user ? await useCode('admin-reset', user.id, str(f, 'code', 12)) : { ok: false as const, error: 'This code has expired. Ask for a new one.' };
  if (!user || !r.ok) return { error: r.ok ? 'Something went wrong.' : r.error };
  await q('update users set password_hash=$1 where id=$2', [hashPassword(next), user.id]);
  await q('delete from sessions where user_id=$1', [user.id]); // sign out everywhere
  forgetSessions();
  await audit(user.id, 'users', 'Reset password with email code', user.email);
  await notify(user, 'password-reset');
  return { ok: 'Password changed. You can sign in now.' };
}
export async function requestRecoveryEmail(_: State, f: FormData): Promise<State> {
  const user = await requireUser();
  const email = str(f, 'email', 120).toLowerCase();
  if (!emailOk(email)) return { error: 'Enter a full email address.' };
  if (!(await allow(`arec:${user.id}`, 5, 3600))) return { error: 'Too many tries. Please wait an hour.' };
  const row = await one('select password_hash from users where id=$1', [user.id]);
  if (!verifyPassword(String(f.get('current') ?? ''), row.password_hash)) return { error: 'Current password is wrong.' };
  const s = await getSettings(), mail = otpEmail('recovery', await issueCode('admin-recovery', user.id, email), user.name, s.site_name, SITE_URL);
  const sent = await sendMail(email, mail.subject, mail.text, mail.html);
  return sent.ok ? { ok: `We sent a 6 digit code to ${email}. Enter it below to confirm.` } : { error: sent.error };
}
export async function confirmRecoveryEmail(_: State, f: FormData): Promise<State> {
  const user = await requireUser();
  if (!(await allow(`arec2:${user.id}`, 10, 3600))) return { error: 'Too many tries. Please wait an hour.' };
  const r = await useCode('admin-recovery', user.id, str(f, 'code', 12));
  if (!r.ok) return { error: r.error };
  await q('update users set recovery_email=$1 where id=$2', [r.extra, user.id]);
  await audit(user.id, 'users', 'Set recovery email', r.extra);
  await notify({ ...user, recovery_email: r.extra }, 'recovery-set');
  return { ok: `Recovery email saved: ${r.extra}. Reset codes now go there.` };
}
export async function removeRecoveryEmail() {
  const user = await requireUser();
  await q("update users set recovery_email='' where id=$1", [user.id]);
  await audit(user.id, 'users', 'Removed recovery email', user.email);
  back('/admin/security/', 'Recovery email removed. Codes now go to your account email.');
}

/* ---------- tools ---------- */
async function saveFaqs(scope: string, ref: number, f: FormData) {
  const qs = f.getAll('faq_q').map(String), as = f.getAll('faq_a').map(String);
  await q('delete from faqs where scope=$1 and ref_id=$2', [scope, ref]);
  let n = 0;
  for (const [i, question] of qs.entries()) {
    if (question.trim() && as[i]?.trim()) await q('insert into faqs (scope,ref_id,question,answer,sort_order) values ($1,$2,$3,$4,$5)', [scope, ref, question.trim().slice(0, 300), as[i].trim().slice(0, 2000), n++]);
  }
}
async function addRedirect(from: string, to: string, code = 301) {
  await q('delete from redirects where from_path=$1', [to]); // avoid loops
  await q('update redirects set to_path=$2 where to_path=$1', [from, to]); // avoid chains
  await q('insert into redirects (from_path,to_path,code) values ($1,$2,$3) on conflict (from_path) do update set to_path=$2, code=$3', [from, to, code]);
}
async function snapshot(kind: string, id: number, version: number, data: object) {
  await q('insert into versions (kind,ref_id,version,data) values ($1,$2,$3,$4)', [kind, id, version, JSON.stringify(data)]);
}

export async function saveTool(_: State, f: FormData): Promise<State> {
  const user = await requireUser('content');
  const id = int(f, 'id'), intent = str(f, 'intent', 10);
  const name = str(f, 'name', 80), slug = slugify(str(f, 'slug', 80) || name), category = await one('select id, slug from categories where id=$1', [int(f, 'category_id')]);
  if (!name || !slug || !category) return { error: 'Tool name, URL and category are required.' };
  if (await one('select 1 from tools where category_id=$1 and slug=$2 and id<>$3', [category.id, slug, id])) return { error: 'Another tool already uses this URL.' };
  const key = str(f, 'component_key', 40);
  const old = id ? await one('select t.*, c.slug as category_slug from tools t join categories c on c.id=t.category_id where t.id=$1', [id]) : undefined;
  if (id && !old) return { error: 'This tool no longer exists.' };
  const status = intent === 'publish' ? 'live' : str(f, 'status', 10) === 'soon' ? 'soon' : old?.status === 'live' ? 'live' : intent === 'review' ? 'review' : 'draft';
  const title = str(f, 'seo_title', 100), desc = str(f, 'seo_description', 220);
  if (status === 'live') {
    if (!title) return { error: 'Could not publish: title is missing. Open the SEO tab.' };
    if (!desc) return { error: 'Could not publish: meta description is missing. Open the SEO tab.' };
    if (!isComponentKey(key)) return { error: 'Could not publish: choose which tool code runs on this page.' };
  }
  const schedule = str(f, 'publish_at', 30);
  const publishAt = schedule ? new Date(`${schedule}:00+05:30`) : null;
  if (publishAt && isNaN(+publishAt)) return { error: 'The schedule date is not valid.' };
  const version = (old?.version ?? 0) + 1;
  const data = {
    category_id: category.id, name, slug, short_promise: str(f, 'short_promise', 110), component_key: key,
    icon: str(f, 'icon', 20) || 'calculator', tag: str(f, 'tag', 10), seo_title: title, seo_description: desc, seo_keywords: str(f, 'seo_keywords', 600), status,
    visible: f.get('visible') === 'on', publish_at: publishAt?.toISOString() ?? null, guide_body: long(f, 'guide_body'),
    formula_text: str(f, 'formula_text', 500), related: f.getAll('related').map(String).slice(0, 3).join(','),
  };
  const cols = Object.keys(data), values = Object.values(data);
  let toolId = id;
  if (old) {
    await q(`update tools set ${cols.map((c, i) => `${c}=$${i + 1}`).join(',')}, version=$${cols.length + 1}, updated_at=now() where id=$${cols.length + 2}`, [...values, version, id]);
    const from = `/${old.category_slug}/${old.slug}/`, to = `/${category.slug}/${slug}/`;
    if (from !== to && old.status === 'live') await addRedirect(from, to);
  } else {
    const [row] = await q(`insert into tools (${cols.join(',')},version) values (${cols.map((_c, i) => `$${i + 1}`).join(',')},$${cols.length + 1}) returning id`, [...values, version]);
    toolId = row.id;
  }
  await saveFaqs('tool', toolId, f);
  await q('delete from presets where tool_id=$1', [toolId]);
  const names = f.getAll('preset_name').map(String), ws = f.getAll('preset_w').map(Number), hs = f.getAll('preset_h').map(Number), kbs = f.getAll('preset_kb').map(Number);
  for (const [i, n] of names.entries()) {
    if (n.trim() && [ws[i], hs[i], kbs[i]].every((x) => Number.isInteger(x) && x > 0)) await q('insert into presets (tool_id,name,width,height,max_kb) values ($1,$2,$3,$4,$5)', [toolId, n.trim().slice(0, 60), ws[i], hs[i], kbs[i]]);
  }
  await snapshot('tool', toolId, version, data);
  await audit(user.id, 'content', status === 'live' && intent === 'publish' ? 'Published' : 'Edited tool', name, `v${version}`);
  refresh();
  if (!id) redirect(`/admin/tools/${toolId}/?ok=${encodeURIComponent('Tool created')}`);
  return { ok: status === 'live' ? 'Saved. Tool page updated and live.' : 'Draft saved.' };
}

export async function restoreVersion(f: FormData) {
  const user = await requireUser('content');
  const v = await one("select * from versions where id=$1 and kind in ('tool','post')", [int(f, 'version_id')]);
  if (!v) back('/admin/dashboard/', '', 'Version not found.');
  // Only the text comes back; URL, status and visibility stay as they are now.
  const d = JSON.parse(v.data);
  if (v.kind === 'tool') await q('update tools set name=$1, short_promise=$2, seo_title=$3, seo_description=$4, guide_body=$5, formula_text=$6, updated_at=now() where id=$7', [d.name, d.short_promise, d.seo_title, d.seo_description, d.guide_body, d.formula_text, v.ref_id]);
  else await q('update posts set title=$1, excerpt=$2, body=$3, seo_title=$4, seo_description=$5, updated_at=now() where id=$6', [d.title, d.excerpt, d.body, d.seo_title, d.seo_description, v.ref_id]);
  await audit(user.id, 'content', 'Restored version', d.name || d.title, `v${v.version}`);
  back(`/admin/${v.kind === 'tool' ? 'tools' : 'guides'}/${v.ref_id}/`, `Text from version ${v.version} restored.`);
}

export async function bulkTools(f: FormData) {
  const user = await requireUser('content');
  const ids = f.getAll('ids').map(Number).filter(Number.isInteger), op = str(f, 'op', 12);
  if (!ids.length) back('/admin/tools/', '', 'Select at least one tool first.');
  let done = 0;
  for (const id of ids) {
    const t = await one('select * from tools where id=$1', [id]);
    if (!t) continue;
    if (op === 'delete') {
      await q('delete from faqs where scope=\'tool\' and ref_id=$1', [id]);
      await q('delete from versions where kind=\'tool\' and ref_id=$1', [id]);
      await q('delete from tools where id=$1', [id]);
    } else if (op === 'publish') {
      if (!t.seo_title || !t.seo_description || !isComponentKey(t.component_key)) continue;
      await q("update tools set status='live', visible=true, publish_at=null, updated_at=now() where id=$1", [id]);
    } else if (op === 'unpublish') await q("update tools set status='draft', updated_at=now() where id=$1", [id]);
    else continue;
    done++;
    await audit(user.id, 'content', `${op[0].toUpperCase()}${op.slice(1)} tool`, t.name);
  }
  const skipped = ids.length - done;
  back('/admin/tools/', `${done} updated.${skipped ? ` ${skipped} skipped: title, meta or tool code is missing.` : ''}`);
}

/* ---------- guides ---------- */
export async function savePost(_: State, f: FormData): Promise<State> {
  const user = await requireUser('content');
  const id = int(f, 'id'), intent = str(f, 'intent', 10);
  const title = str(f, 'title', 150), slug = slugify(str(f, 'slug', 80) || title), body = long(f, 'body');
  if (!title || !slug) return { error: 'A title is required.' };
  if (await one('select 1 from posts where slug=$1 and id<>$2', [slug, id])) return { error: 'Another guide already uses this URL.' };
  const old = id ? await one('select * from posts where id=$1', [id]) : undefined;
  if (id && !old) return { error: 'This guide no longer exists.' };
  const status = intent === 'publish' ? 'live' : intent === 'unpublish' ? 'draft' : old?.status ?? 'draft';
  if (status === 'live' && !body.trim()) return { error: 'Could not publish: the guide text is empty.' };
  const schedule = str(f, 'publish_at', 30);
  const publishAt = schedule ? new Date(`${schedule}:00+05:30`) : null;
  if (publishAt && isNaN(+publishAt)) return { error: 'The schedule date is not valid.' };
  const version = (old?.version ?? 0) + 1;
  const data = {
    title, slug, excerpt: str(f, 'excerpt', 300), body, category: str(f, 'category', 40), tags: str(f, 'tags', 200),
    tool_id: int(f, 'tool_id') || null, seo_title: str(f, 'seo_title', 100), seo_description: str(f, 'seo_description', 220),
    author: str(f, 'author', 60), status, publish_at: publishAt?.toISOString() ?? null,
  };
  const cols = Object.keys(data), values = Object.values(data);
  let postId = id;
  if (old) {
    await q(`update posts set ${cols.map((c, i) => `${c}=$${i + 1}`).join(',')}, version=$${cols.length + 1}, updated_at=now() where id=$${cols.length + 2}`, [...values, version, id]);
    if (old.slug !== slug && old.status === 'live') await addRedirect(`/blog/${old.slug}/`, `/blog/${slug}/`);
  } else {
    const [row] = await q(`insert into posts (${cols.join(',')},version) values (${cols.map((_c, i) => `$${i + 1}`).join(',')},$${cols.length + 1}) returning id`, [...values, version]);
    postId = row.id;
  }
  await saveFaqs('post', postId, f);
  await snapshot('post', postId, version, data);
  await audit(user.id, 'content', intent === 'publish' ? 'Published guide' : 'Edited guide', title, `v${version}`);
  refresh();
  if (!id) redirect(`/admin/guides/${postId}/?ok=${encodeURIComponent('Guide created')}`);
  return { ok: status === 'live' ? 'Saved. Guide is live.' : 'Draft saved.' };
}
export async function deletePost(f: FormData) {
  const user = await requireUser('content');
  const id = int(f, 'id');
  const p = await one('select title from posts where id=$1', [id]);
  if (p) {
    await q("delete from faqs where scope='post' and ref_id=$1", [id]);
    await q("delete from versions where kind='post' and ref_id=$1", [id]);
    await q('delete from posts where id=$1', [id]);
    await audit(user.id, 'content', 'Deleted guide', p.title);
  }
  back('/admin/guides/', 'Guide deleted.');
}

/* ---------- categories ---------- */
export async function saveCategory(f: FormData) {
  const user = await requireUser('content');
  const id = int(f, 'id'), name = str(f, 'name', 40), slug = slugify(str(f, 'slug', 40) || name);
  const here = `/admin/categories/${id ? `?edit=${id}` : '?edit=new'}`;
  if (!name || !slug) back(here, '', 'Name and URL are required.');
  if (['admin', 'api', 'blog', 'search', 'about', 'contact', 'terms', 'disclaimer', 'privacy-policy', 'media', 'icons', 'og'].includes(slug)) back(here, '', 'This URL is reserved.');
  if (await one('select 1 from categories where slug=$1 and id<>$2', [slug, id])) back(here, '', 'This URL is already used.');
  const values = [name, slug, str(f, 'h1', 80), str(f, 'description', 400), str(f, 'seo_title', 100), str(f, 'seo_description', 220), str(f, 'icon', 20) || 'folder', str(f, 'note', 600), f.get('is_active') === 'on'];
  if (id) {
    const old = await one('select slug from categories where id=$1', [id]);
    await q('update categories set name=$1,slug=$2,h1=$3,description=$4,seo_title=$5,seo_description=$6,icon=$7,note=$8,is_active=$9 where id=$10', [...values, id]);
    if (old && old.slug !== slug) {
      await addRedirect(`/${old.slug}/`, `/${slug}/`);
      for (const t of await q('select slug from tools where category_id=$1', [id])) await addRedirect(`/${old.slug}/${t.slug}/`, `/${slug}/${t.slug}/`);
    }
  } else {
    await q('insert into categories (name,slug,h1,description,seo_title,seo_description,icon,note,is_active,sort_order) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,(select coalesce(max(sort_order),0)+1 from categories))', values);
  }
  await audit(user.id, 'content', id ? 'Edited category' : 'Added category', name);
  back('/admin/categories/', 'Category saved.');
}
export async function moveCategory(f: FormData) {
  await requireUser('content');
  const rows = await q('select id from categories order by sort_order, id');
  const i = rows.findIndex((r) => r.id === int(f, 'id')), j = i + (str(f, 'dir', 4) === 'up' ? -1 : 1);
  if (i >= 0 && j >= 0 && j < rows.length) {
    [rows[i], rows[j]] = [rows[j], rows[i]];
    for (const [n, r] of rows.entries()) await q('update categories set sort_order=$1 where id=$2', [n, r.id]);
  }
  back('/admin/categories/', 'Order updated.');
}

/* ---------- SEO and redirects ---------- */
export async function saveSeo(f: FormData) {
  const user = await requireUser('seo');
  const kind = str(f, 'kind', 12), id = int(f, 'id');
  if (!['tools', 'posts', 'categories'].includes(kind)) back('/admin/seo/', '', 'Unknown page.');
  await q(`update ${kind} set seo_title=$1, seo_description=$2 where id=$3`, [str(f, 'seo_title', 100), str(f, 'seo_description', 220), id]);
  if (kind === 'tools') await q('update tools set index_status=$1 where id=$2', [['indexed', 'pending'].includes(str(f, 'index_status', 10)) ? str(f, 'index_status', 10) : 'unknown', id]);
  await audit(user.id, 'seo', 'Edited SEO', str(f, 'path', 200));
  back('/admin/seo/', 'SEO saved.');
}
export async function refreshSitemap() {
  const user = await requireUser('seo');
  await audit(user.id, 'seo', 'Sitemap refreshed', '/sitemap.xml');
  back('/admin/seo/', 'Sitemap is up to date. It is built from the database on every request.');
}
export async function saveRedirect(f: FormData) {
  const user = await requireUser('seo');
  const norm = (p: string) => { const v = '/' + p.replace(/^\/+|\/+$/g, ''); return v === '/' ? '/' : v + '/'; };
  const rawFrom = str(f, 'from', 200), rawTo = str(f, 'to', 200), code = int(f, 'code') === 302 ? 302 : 301;
  const valid = (p: string) => /^\/?[a-z0-9\-_/]*$/i.test(p) && !p.startsWith('//');
  if (!rawFrom || !rawTo || !valid(rawFrom) || !valid(rawTo)) back('/admin/redirects/', '', 'Use site paths such as /old-emi/.');
  const from = norm(rawFrom), to = norm(rawTo);
  if (from === to || from === '/') back('/admin/redirects/', '', 'These two paths cannot be used.');
  await addRedirect(from, to, code);
  await audit(user.id, 'seo', 'Added redirect', `${from} to ${to}`, String(code));
  back('/admin/redirects/', 'Redirect added. It applies when the old page no longer exists.');
}
export async function deleteRedirect(f: FormData) {
  const user = await requireUser('seo');
  const [r] = await q('delete from redirects where id=$1 returning from_path', [int(f, 'id')]);
  if (r) await audit(user.id, 'seo', 'Removed redirect', r.from_path);
  back('/admin/redirects/', 'Redirect removed.');
}

/* ---------- ads ---------- */
async function overLimit(pageType: string, id: number) {
  if (pageType === 'all' || pageType === 'generate') return false;
  const { max_ads } = await getSettings();
  const row = await one<{ n: string }>('select count(*) as n from ad_slots where page_type=$1 and is_enabled and id<>$2', [pageType, id]);
  return Number(row!.n) >= Number(max_ads);
}
/** Reads and checks the fields shared by "add" and "save" for one ad unit. */
function slotFields(f: FormData) {
  const placement = str(f, 'placement', 20), format = str(f, 'format', 12), device = str(f, 'device', 8);
  const size = str(f, 'size', 9), mobile = str(f, 'mobile_size', 9);
  if (!PLACES[placement]) return { error: 'Choose where the ad should appear.' };
  if (!FORMATS[format] || !DEVICES[device]) return { error: 'Choose a format and a device.' };
  if (!isSize(size) || (mobile && !isSize(mobile))) return { error: 'Sizes look like 728x90 (width x height).' };
  const layoutKey = str(f, 'layout_key', 40).replace(/[^\w-]/g, '');
  if (format === 'in-feed' && !layoutKey) return { error: 'In-feed ads need the layout key from AdSense.' };
  return { placement, format, device, size, mobile, layoutKey, pageType: PLACES[placement][1], adsense: str(f, 'adsense_slot_id', 30).replace(/\D/g, ''), name: str(f, 'name', 60) };
}
export async function saveSlot(f: FormData) {
  const user = await requireUser('ads');
  const id = int(f, 'id'), enabled = f.get('is_enabled') === 'on';
  const slot = await one('select * from ad_slots where id=$1', [id]);
  if (!slot) back('/admin/ads/', '', 'Ad unit not found.');
  const v = slotFields(f);
  if ('error' in v) back('/admin/ads/', '', v.error);
  if (enabled && (await overLimit(v.pageType, id))) back('/admin/ads/', '', 'Not saved: too many ads on this page group. Raise the limit under Rules, or turn another off.');
  await q('update ad_slots set name=$1, placement=$2, page_type=$3, format=$4, device=$5, size=$6, mobile_size=$7, layout_key=$8, adsense_slot_id=$9, is_enabled=$10 where id=$11', [v.name || slot.name, v.placement, v.pageType, v.format, v.device, v.size, v.mobile, v.layoutKey, v.adsense, enabled, id]);
  await audit(user.id, 'ads', enabled ? 'Updated ad unit' : 'Turned off ad unit', slot.code);
  refresh();
  back('/admin/ads/', `${slot.code} saved.`);
}
export async function addSlot(f: FormData) {
  const user = await requireUser('ads');
  const name = str(f, 'name', 60);
  const v = slotFields(f);
  if (!name) back('/admin/ads/', '', 'Give the ad unit a name.');
  if ('error' in v) back('/admin/ads/', '', v.error);
  const code = 'U' + Date.now().toString(36).toUpperCase().slice(-6);
  // A new unit starts off. It shows once it has an AdSense slot ID and is turned on.
  await q('insert into ad_slots (code,name,size,mobile_size,page_type,placement,format,device,layout_key,adsense_slot_id,is_enabled) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)', [code, name, v.size, v.mobile, v.pageType, v.placement, v.format, v.device, v.layoutKey, v.adsense, Boolean(v.adsense) && !(await overLimit(v.pageType, 0))]);
  await audit(user.id, 'ads', 'Added ad unit', `${code} ${name}`);
  refresh();
  back('/admin/ads/', 'Ad unit added.');
}
export async function deleteSlot(f: FormData) {
  const user = await requireUser('ads');
  const [r] = await q('delete from ad_slots where id=$1 returning code,name', [int(f, 'id')]);
  if (r) await audit(user.id, 'ads', 'Removed ad unit', `${r.code} ${r.name}`);
  refresh();
  back('/admin/ads/', 'Ad unit removed.');
}
export async function saveAdsConfig(f: FormData) {
  const user = await requireUser('ads');
  if (f.has('ads_txt')) {
    const text = long(f, 'ads_txt').trim();
    const bad = text.split('\n').filter((l) => l && !l.startsWith('#') && !/^[\w.-]+,\s*[\w-]+,\s*(DIRECT|RESELLER)(,\s*\w+)?$/i.test(l.trim()));
    if (bad.length) back('/admin/ads/', '', `ads.txt line is not valid: ${bad[0]}`);
    await setSetting('ads_txt', text);
  } else if (f.has('float_promos')) {
    const text = long(f, 'float_promos').trim().slice(0, 2000);
    const { bad } = parsePromos(text);
    if (bad.length) back('/admin/ads/', '', `Write each advert as "Text | https://address". Check: ${bad[0].slice(0, 80)}`);
    await setSetting('float_banner', f.get('float_banner') === 'on' ? '1' : '0');
    await setSetting('float_promos', text);
  } else {
    await setSetting('consent_banner', f.get('consent_banner') === 'on' ? '1' : '0');
    await setSetting('max_ads', String(Math.min(10, Math.max(0, int(f, 'max_ads')))));
  }
  bust();
  await audit(user.id, 'ads', 'Updated ads settings', f.has('ads_txt') ? 'ads.txt' : f.has('float_promos') ? 'Bottom strip' : 'Consent and rules');
  back('/admin/ads/', 'Saved.');
}

/* ---------- media and messages ---------- */
export async function uploadMedia(_: State, f: FormData): Promise<State> {
  const user = await requireUser('content');
  const file = f.get('file');
  if (!(file instanceof File) || !file.size) return { error: 'Choose an image.' };
  if (file.type !== 'image/webp' || file.size > 1_000_000) return { error: 'The image must become a WebP under 1 MB. Try a smaller picture.' };
  const name = (slugify(str(f, 'name', 80).replace(/\.\w+$/, '')) || 'image') + '.webp';
  await q('insert into media (name,mime,size,alt_text,data) values ($1,$2,$3,$4,$5)', [name, file.type, file.size, str(f, 'alt', 200), Buffer.from(await file.arrayBuffer()).toString('base64')]);
  await audit(user.id, 'content', 'Uploaded image', name);
  refresh();
  return { ok: `${name} uploaded.` };
}
export async function saveMedia(f: FormData) {
  const user = await requireUser('content');
  const id = int(f, 'id');
  if (str(f, 'op', 8) === 'delete') {
    const used = await one('select 1 from posts where body like $1 union select 1 from tools where guide_body like $1', [`%(/media/${id}/)%`]);
    if (used) back('/admin/media/', '', 'This image is used in a page. Remove it there first.');
    await q('delete from media where id=$1', [id]);
    await audit(user.id, 'content', 'Deleted image', `#${id}`);
    back('/admin/media/', 'Image deleted.');
  }
  await q('update media set alt_text=$1 where id=$2', [str(f, 'alt', 200), id]);
  back('/admin/media/', 'Alt text saved.');
}
export async function saveMessage(f: FormData) {
  const user = await requireUser('content');
  const id = int(f, 'id');
  if (str(f, 'op', 8) === 'delete') {
    await q('delete from messages where id=$1', [id]);
    await audit(user.id, 'content', 'Deleted message', `#${id}`);
    back('/admin/messages/', 'Message deleted.');
  }
  await q("update messages set reply=$1, status='replied' where id=$2", [long(f, 'reply').slice(0, 4000), id]);
  await audit(user.id, 'content', 'Replied to message', `#${id}`);
  back(`/admin/messages/?id=${id}`, 'Reply saved.');
}

/* ---------- users ---------- */
const ROLES: Role[] = ['owner', 'editor', 'seo'];
export async function inviteUser(_: State, f: FormData): Promise<State> {
  const user = await requireUser('users');
  const name = str(f, 'name', 60), email = str(f, 'email', 120).toLowerCase(), role = str(f, 'role', 8) as Role;
  if (!name || !emailOk(email) || !ROLES.includes(role)) return { error: 'Enter a name, email and role.' };
  if (await one('select 1 from users where email=$1', [email])) return { error: 'This email already has an account.' };
  const password = randomToken(12);
  await q('insert into users (name,email,password_hash,role) values ($1,$2,$3,$4)', [name, email, hashPassword(password), role]);
  await audit(user.id, 'users', 'Invited user', email, role);
  refresh();
  return { ok: `Account created for ${email}. Share this temporary password privately; it is shown once.`, password };
}
export async function updateUser(f: FormData) {
  const me = await requireUser('users');
  const id = int(f, 'id');
  if (id === me.id) back('/admin/users/', '', 'You cannot change or remove your own account here.');
  const target = await one('select email from users where id=$1', [id]);
  if (!target) back('/admin/users/', '', 'User not found.');
  if (str(f, 'op', 8) === 'delete') {
    await q('delete from users where id=$1', [id]);
    await audit(me.id, 'users', 'Removed user', target.email);
    back('/admin/users/', 'User removed.');
  }
  const role = str(f, 'role', 8) as Role;
  if (!ROLES.includes(role)) back('/admin/users/', '', 'Unknown role.');
  await q('update users set role=$1 where id=$2', [role, id]);
  await q('delete from sessions where user_id=$1', [id]);
  await audit(me.id, 'users', 'Changed role', target.email, role);
  back('/admin/users/', 'Role updated.');
}

/* ---------- people who sign up on the public site ---------- */
export async function updateMember(f: FormData) {
  const me = await requireUser('users');
  const id = int(f, 'id'), op = str(f, 'op', 10);
  const m = await one('select email from members where id=$1', [id]);
  if (!m) back('/admin/members/', '', 'Member not found.');
  if (op === 'delete') {
    await q('delete from profiles where member_id=$1', [id]);
    await q('delete from members where id=$1', [id]);
    await audit(me.id, 'users', 'Deleted site member', m.email);
    back('/admin/members/', 'Member and their pages deleted.');
  }
  if (op === 'block' || op === 'unblock') {
    await q('update members set blocked=$2 where id=$1', [id, op === 'block']);
    if (op === 'block') await q('delete from member_sessions where member_id=$1', [id]);
    await audit(me.id, 'users', op === 'block' ? 'Blocked site member' : 'Unblocked site member', m.email);
    back('/admin/members/', op === 'block' ? 'Member blocked and signed out.' : 'Member unblocked.');
  }
  if (op === 'page') {
    const slug = str(f, 'slug', 40).toLowerCase();
    await q('delete from profiles where slug=$1 and member_id=$2', [slug, id]);
    await audit(me.id, 'users', 'Deleted member page', slug);
    back('/admin/members/', 'Page deleted.');
  }
  back('/admin/members/', '', 'Unknown action.');
}

/* ---------- settings ---------- */
export async function saveSettings(f: FormData) {
  const user = await requireUser('settings');
  const tab = str(f, 'tab', 12);
  const FIELDS: Record<string, (keyof Settings)[]> = {
    general: ['site_name', 'tagline', 'contact_email', 'author_name'], analytics: ['ga_id', 'gtm_id', 'meta_pixel_id', 'ad_earnings'],
    seo: ['home_title', 'home_description', 'seo_keywords', 'search_verification', 'bing_verification'],
    ads: ['adsense_id'], app: ['app_apk_url', 'app_version', 'app_playstore_url', 'app_min_version', 'app_update_notes'], policies: ['page_about', 'page_privacy', 'page_terms', 'page_disclaimer'], appearance: [],
  };
  if (!(tab in FIELDS)) back('/admin/settings/', '', 'Unknown tab.');
  const here = `/admin/settings/?tab=${tab}`;
  for (const key of FIELDS[tab]) {
    const value = long(f, key).trim();
    if (key === 'site_name' && !value) back(here, '', 'Site name is required.');
    if (key === 'ga_id' && value && !/^G-[A-Z0-9]+$/.test(value)) back(here, '', 'The Analytics ID looks like G-XXXXXXXXXX.');
    if (key === 'gtm_id' && value && !/^GTM-[A-Z0-9]+$/.test(value)) back(here, '', 'The Tag Manager ID looks like GTM-XXXXXXX.');
    if (key === 'meta_pixel_id' && value && !/^\d{6,20}$/.test(value)) back(here, '', 'The Meta Pixel ID is a number.');
    if (key === 'home_title' && value.length > 70) back(here, '', 'Keep the home title under 70 characters.');
    if (key === 'home_description' && value.length > 170) back(here, '', 'Keep the home description under 170 characters.');
    // Verification codes: the whole meta tag can be pasted; only the code is kept.
    if (key === 'search_verification' || key === 'bing_verification') {
      const code = (value.match(/content=["']([^"']+)["']/)?.[1] ?? value).trim();
      if (code && !/^[\w-]{10,100}$/.test(code)) back(here, '', 'Paste the verification code or the whole meta tag.');
      await setSetting(key, code);
      continue;
    }
    if ((key === 'app_apk_url' || key === 'app_playstore_url') && value && !/^https:\/\/[^\s"'<>]+$/.test(value)) back(here, '', 'The app link must be a full https:// address.');
    // The publisher ID is a secret field: empty means keep the stored value.
    if (key === 'adsense_id') {
      if (f.get('clear_adsense') === 'on') await setSetting(key, '');
      else if (value) {
        if (!/^ca-pub-\d{10,20}$/.test(value)) back(here, '', 'The publisher ID looks like ca-pub-1234567890123456.');
        await setSetting(key, value);
      }
      continue;
    }
    await setSetting(key, value || (key.startsWith('page_') ? DEFAULTS[key] : ''));
  }
  if (tab === 'policies') await setSetting('policies_updated', new Date().toISOString().slice(0, 10));
  if (tab === 'appearance') {
    await setSetting('admin_dark', f.get('admin_dark') === 'on' ? '1' : '0');
    await setSetting('reduce_effects', f.get('reduce_effects') === 'on' ? '1' : '0');
  }
  await audit(user.id, 'settings', 'Updated settings', tab);
  back(here, 'Settings saved.');
}

/* ---------- email provider (Admin, Settings, Email) ---------- */
const MAIL_KEYS = ['mail_provider', 'mail_from_name', 'mail_from_email', 'mail_reply_to', 'smtp_host', 'smtp_port', 'smtp_secure', 'smtp_user'] as const;
export async function saveEmailSettings(f: FormData) {
  const user = await requireUser('settings');
  const here = '/admin/settings/?tab=email';
  const provider = str(f, 'mail_provider', 10);
  if (!['', 'resend', 'smtp'].includes(provider)) back(here, '', 'Choose a provider.');
  const fromEmail = str(f, 'mail_from_email', 120), replyTo = str(f, 'mail_reply_to', 120);
  if (provider && !emailOk(fromEmail)) back(here, '', 'Enter the sender email, for example no-reply@your-domain.');
  if (replyTo && !emailOk(replyTo)) back(here, '', 'The reply-to email is not valid.');
  const host = str(f, 'smtp_host', 120), port = str(f, 'smtp_port', 5);
  if (provider === 'smtp' && (!/^[\w.-]+$/.test(host) || (port && !/^\d{2,5}$/.test(port)))) back(here, '', 'Enter the SMTP server (like smtp.gmail.com) and port (465 or 587).');
  const values: Record<(typeof MAIL_KEYS)[number], string> = {
    mail_provider: provider, mail_from_name: str(f, 'mail_from_name', 60).replace(/[<>"]/g, ''), mail_from_email: fromEmail, mail_reply_to: replyTo,
    smtp_host: host, smtp_port: port, smtp_secure: f.get('smtp_secure') === 'on' ? '1' : '0', smtp_user: str(f, 'smtp_user', 120),
  };
  for (const k of MAIL_KEYS) await setConfig(k, values[k]);
  // Secrets: an empty box keeps the saved value. The tick boxes remove it.
  for (const k of ['resend_api_key', 'smtp_pass'] as const) {
    if (f.get(`clear_${k}`) === 'on') await setConfig(k, '', true);
    else { const v = str(f, k, 300); if (v) await setConfig(k, v, true); }
  }
  await audit(user.id, 'settings', 'Updated email settings', provider || 'environment');
  back(here, 'Email settings saved. Send a test email to check them.');
}
export async function sendTestEmail(f: FormData) {
  const user = await requireUser('settings');
  const here = '/admin/settings/?tab=email';
  const to = str(f, 'to', 120);
  if (!emailOk(to)) back(here, '', 'Enter an email address for the test.');
  if (!(await allow(`mailtest:${user.id}`, 10, 3600))) back(here, '', 'Too many tests. Try again later.');
  const r = await testMail(to);
  await audit(user.id, 'settings', r.ok ? 'Sent test email' : 'Test email failed', to);
  back(here, r.ok ? `Test email sent to ${to}. Check the inbox and spam folder.` : '', r.ok ? '' : r.error);
}
