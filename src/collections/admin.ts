// Read models for the admin: dashboard numbers, SEO rows and "needs attention".
import { q } from '../lib/db';
import { TOOL_SELECT, toolPath, type Post, type Tool } from './queries';

export const COMPONENT_KEYS = ['emi', 'sip', 'gst', 'fd', 'age', 'percentage', 'word-counter', 'image-resize', 'image-compress', 'pdf-merge', 'photo-signature', 'image-convert', 'pdf-to-image', 'image-to-pdf', 'qr', 'qr-design', 'qr-studio', 'link-hub', 'currency'];
/** Keys may carry a setting after a colon (image-convert:jpg>png). */
export const isComponentKey = (k: string) => COMPONENT_KEYS.includes(k.split(':')[0]);
export const STATUS_LABEL: Record<string, string> = { live: 'Live', draft: 'Draft', review: 'Needs review', soon: 'Soon' };
export const INDEX_LABEL: Record<string, string> = { indexed: 'Indexed', pending: 'Pending', unknown: 'Unknown' };

export const allTools = () => q<Tool>(`${TOOL_SELECT} order by c.sort_order, t.sort_order, t.id`);
export const allPosts = () => q<Post>('select * from posts order by updated_at desc, id desc');

export async function viewsByPath(days = 28) {
  const rows = await q<{ path: string; views: string }>('select path, sum(views) as views from page_views where day > current_date - $1::int group by path', [days]);
  return new Map(rows.map((r) => [r.path, Number(r.views)]));
}
export async function viewsByDay(days: number) {
  const rows = await q<{ day: string; views: string }>("select to_char(day,'YYYY-MM-DD') as day, sum(views) as views from page_views where day > current_date - $1::int group by day order by day", [days]);
  const map = new Map(rows.map((r) => [r.day, Number(r.views)]));
  return Array.from({ length: days }, (_, i) => map.get(new Date(Date.now() - (days - 1 - i) * 86400000).toISOString().slice(0, 10)) ?? 0);
}

export type SeoRow = { kind: 'tools' | 'posts' | 'categories'; id: number; path: string; name: string; title: string; description: string; faqs: number; live: boolean; index_status: string };
export async function seoRows(): Promise<SeoRow[]> {
  const [tools, posts, cats, faqs] = await Promise.all([
    allTools(), allPosts(), q('select * from categories order by sort_order, id'),
    q<{ scope: string; ref_id: number; n: string }>('select scope, ref_id, count(*) as n from faqs group by scope, ref_id'),
  ]);
  const count = (scope: string, id: number) => Number(faqs.find((f) => f.scope === scope && f.ref_id === id)?.n ?? 0);
  return [
    ...cats.map((c): SeoRow => ({ kind: 'categories', id: c.id, path: `/${c.slug}/`, name: c.name, title: c.seo_title, description: c.seo_description, faqs: count('category', c.id), live: c.is_active, index_status: '' })),
    ...tools.filter((t) => t.status !== 'soon').map((t): SeoRow => ({ kind: 'tools', id: t.id, path: toolPath(t), name: t.name, title: t.seo_title, description: t.seo_description, faqs: count('tool', t.id), live: t.status === 'live' && t.visible, index_status: t.index_status })),
    ...posts.map((p): SeoRow => ({ kind: 'posts', id: p.id, path: `/blog/${p.slug}/`, name: p.title, title: p.seo_title || p.title, description: p.seo_description || p.excerpt, faqs: count('post', p.id), live: p.status === 'live', index_status: '' })),
  ];
}

export type Attention = { icon: string; title: string; note: string; href: string };
export async function attention(): Promise<Attention[]> {
  const [rows, tools, posts, msgs] = await Promise.all([
    seoRows(), allTools(), allPosts(), q<{ n: string }>("select count(*) as n from messages where status='open'"),
  ]);
  const items: Attention[] = [];
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const notIndexed = rows.filter((r) => r.kind === 'tools' && r.live && r.index_status !== 'indexed').length;
  if (notIndexed) items.push({ icon: 'search', title: `${plural(notIndexed, 'tool page')} not marked indexed`, note: 'Check Search Console', href: '/admin/seo/' });
  const noMeta = rows.filter((r) => r.live && !r.description).length;
  if (noMeta) items.push({ icon: 'alert', title: `${plural(noMeta, 'page')} without meta text`, note: 'Open SEO manager', href: '/admin/seo/' });
  const open = Number(msgs[0].n);
  if (open) items.push({ icon: 'mail', title: plural(open, 'new message'), note: 'Contact form', href: '/admin/messages/' });
  const waiting = posts.filter((p) => p.status === 'review').length;
  if (waiting) items.push({ icon: 'book', title: `${plural(waiting, 'guide')} waiting for review`, note: 'Open guides', href: '/admin/guides/' });
  // Broken internal links in tool and guide text.
  const known = new Set(['/', '/blog/', '/about/', '/contact/', '/search/', '/privacy-policy/', '/terms/', '/disclaimer/', ...rows.filter((r) => r.live).map((r) => r.path)]);
  for (const doc of [...tools.map((t) => ({ name: t.name, body: t.guide_body, href: `/admin/tools/${t.id}/` })), ...posts.map((p) => ({ name: p.title, body: p.body, href: `/admin/guides/${p.id}/` }))]) {
    const broken = [...doc.body.matchAll(/(?<!!)\]\((\/[^)\s#?]*)/g)].filter((m) => !known.has(m[1])).length;
    if (broken) items.push({ icon: 'alert', title: plural(broken, 'broken link'), note: `In ${doc.name}`, href: doc.href });
  }
  return items;
}
