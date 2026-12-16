import { q } from '@/lib/db';

/** Live tools and blogs for the Android app: public content only, the same as the website shows. */
export async function GET() {
  const [categories, tools, posts, presets] = await Promise.all([
    q('select slug, name, description from categories order by sort_order'),
    q(`select t.slug, t.name, t.component_key as key, t.icon, t.short_promise as promise, c.slug as cat
       from tools t join categories c on c.id = t.category_id where t.status = 'live' order by t.sort_order`),
    q("select slug, title, category, excerpt, body from posts where status = 'live' order by updated_at desc"),
    q('select id, name, width, height, max_kb from presets order by id'),
  ]);
  return Response.json({ categories, tools, posts, presets }, { headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600' } });
}
