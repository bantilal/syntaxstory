// Run from the project root: npx tsx android-app/scripts/catalog.mts
// Writes src/catalog.json (tools, categories, blogs, photo presets) from the same content packs as the
// website. Uses a throwaway in-memory database: nothing is read from or written to the live site.
import { writeFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { SCHEMA } from '../src/collections/schema';
import { seed } from '../src/collections/seed';
import { ensureContent } from '../src/collections/content-pack';
import { ensureSeoPack } from '../src/collections/seo-pack';
import type { Query } from '../src/lib/db';

const db = new PGlite();
const q: Query = async (text, params) => (await db.query(text, params as any[])).rows as any[];
await db.exec(SCHEMA);
await seed(q);
await ensureContent(q);
await ensureSeoPack(q);

const categories = await q('select slug, name, description from categories order by sort_order');
const tools = await q(`select t.slug, t.name, t.component_key as key, t.icon, t.short_promise as promise, c.slug as cat
  from tools t join categories c on c.id = t.category_id where t.status = 'live' order by t.sort_order`);
const posts = await q("select slug, title, category, excerpt, body from posts where status = 'live' order by updated_at desc");
const presets = await q('select id, name, width, height, max_kb from presets order by id');
const json = JSON.stringify({ categories, tools, posts, presets });
writeFileSync(new URL('../android-app/src/catalog.json', import.meta.url), JSON.stringify({ categories, tools, posts, presets }));
console.log(`${tools.length} tools, ${categories.length} categories, ${posts.length} blogs, ${presets.length} presets`);
await db.close();
