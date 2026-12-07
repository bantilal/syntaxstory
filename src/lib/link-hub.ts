// Link hub storage. The rules live in link-hub-core.ts so browser code can share them.
import { q, one } from './db';
import { randomToken, sha256 } from './security';
import { cleanDesign, type Profile } from './link-hub-core';
import { readLayout } from './page-blocks';
export * from './link-hub-core';

const parse = <T,>(t: string, d: T): T => { try { return JSON.parse(t); } catch { return d; } };
const row = (r: any): Profile => {
  const links: Profile['links'] = parse(r.links, []);
  return { slug: r.slug, name: r.name, title: r.title, bio: r.bio, theme: r.theme, links, views: r.views, qr_mode: r.qr_mode, design: cleanDesign(parse(r.design, {})), layout: readLayout(r.layout ?? '', links.map((l) => l.id)) };
};
type Data = Omit<Profile, 'views'>;
export async function getProfile(slug: string) {
  const r = await one('select * from profiles where slug=$1', [slug]);
  return r ? row(r) : null;
}
/** Creates a page. Returns the edit key (shown once for anonymous pages; members do not need it). */
export async function createProfile(p: Data, memberId?: number) {
  const key = randomToken(9);
  const done = await q('insert into profiles (slug,name,title,bio,theme,links,key_hash,member_id,qr_mode,design,layout) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) on conflict (slug) do nothing returning slug',
    [p.slug, p.name, p.title, p.bio, p.theme, JSON.stringify(p.links), sha256(key), memberId ?? null, p.qr_mode, JSON.stringify(p.design), JSON.stringify(p.layout)]);
  return done.length ? key : null;
}
export async function authProfile(slug: string, key: string) {
  const r = await one('select * from profiles where slug=$1 and key_hash=$2', [slug, sha256(key)]);
  return r ? row(r) : null;
}
export async function saveProfile(p: Data) {
  await q('update profiles set name=$2,title=$3,bio=$4,theme=$5,links=$6,qr_mode=$7,design=$8,layout=$9,updated_at=now() where slug=$1', [p.slug, p.name, p.title, p.bio, p.theme, JSON.stringify(p.links), p.qr_mode, JSON.stringify(p.design), JSON.stringify(p.layout)]);
}
export const removeProfile = (slug: string) => q('delete from profiles where slug=$1', [slug]);

/* ---------- people with an account ---------- */
export const ownedProfile = async (memberId: number, slug: string) => {
  const r = await one('select * from profiles where slug=$1 and member_id=$2', [slug, memberId]);
  return r ? row(r) : null;
};
export const countOwned = async (memberId: number) => Number((await one<{ n: string }>('select count(*) as n from profiles where member_id=$1', [memberId]))!.n);

/* ---------- tracking: views, QR scans and link taps per day ---------- */
export type Kind = 'view' | 'scan' | 'click';
export const bump = (slug: string, kind: Kind) => q('insert into profile_stats (slug,day,kind,count) select $1,current_date,$2,1 where exists (select 1 from profiles where slug=$1) on conflict (slug,day,kind) do update set count=profile_stats.count+1', [slug, kind]);
export const countView = (slug: string) => bump(slug, 'view').then(() => q('update profiles set views=views+1 where slug=$1', [slug]));
export const countClick = (slug: string, id: string) => bump(slug, 'click').then(() => q('insert into profile_clicks (slug,link_id,clicks) select $1,$2,1 where exists (select 1 from profiles where slug=$1) on conflict (slug,link_id) do update set clicks=profile_clicks.clicks+1', [slug, id.slice(0, 8)]));
export async function clickTotals(slug: string) {
  const rows = await q<{ link_id: string; clicks: number }>('select link_id, clicks from profile_clicks where slug=$1', [slug]);
  return Object.fromEntries(rows.map((r) => [r.link_id, r.clicks]));
}
export type Stats = { views: number; scans: number; clicks: number; days: { day: string; view: number; scan: number; click: number }[]; byLink: Record<string, number> };
/** Totals, the last 14 days and taps per link for each page a member owns. */
export async function memberPages(memberId: number): Promise<(Profile & { stats: Stats })[]> {
  const pages = (await q('select * from profiles where member_id=$1 order by created_at', [memberId])).map(row);
  if (!pages.length) return [];
  const [tot, days, links] = await Promise.all([
    q<{ slug: string; kind: Kind; n: string }>('select slug, kind, sum(count) as n from profile_stats where slug in (select slug from profiles where member_id=$1) group by slug, kind', [memberId]),
    q<{ slug: string; day: string; kind: Kind; count: number }>("select slug, to_char(day,'YYYY-MM-DD') as day, kind, count from profile_stats where slug in (select slug from profiles where member_id=$1) and day > current_date - 14", [memberId]),
    q<{ slug: string; link_id: string; clicks: number }>('select slug, link_id, clicks from profile_clicks where slug in (select slug from profiles where member_id=$1)', [memberId]),
  ]);
  const span = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10));
  return pages.map((p) => {
    const t = (k: Kind) => Number(tot.find((x) => x.slug === p.slug && x.kind === k)?.n ?? 0);
    const d = (day: string, k: Kind) => days.find((x) => x.slug === p.slug && x.day === day && x.kind === k)?.count ?? 0;
    return { ...p, stats: { views: t('view'), scans: t('scan'), clicks: t('click'), days: span.map((day) => ({ day, view: d(day, 'view'), scan: d(day, 'scan'), click: d(day, 'click') })), byLink: Object.fromEntries(links.filter((l) => l.slug === p.slug).map((l) => [l.link_id, l.clicks])) } };
  });
}
