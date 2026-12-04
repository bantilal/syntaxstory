// Setup for the content bot (built later). It can only create drafts that wait for human review.
import { one, q } from '@/lib/db';
import { safeEqual } from '@/lib/security';
import { slugify } from '@/lib/format';

export async function POST(req: Request) {
  const token = process.env.BOT_API_TOKEN;
  if (!token) return Response.json({ error: 'Bot API is disabled.' }, { status: 404 });
  if (!safeEqual(req.headers.get('authorization') || '', `Bearer ${token}`)) return Response.json({ error: 'Unauthorized.' }, { status: 401 });
  const b = await req.json().catch(() => null);
  const title = String(b?.title || '').trim().slice(0, 150), body = String(b?.body || '').slice(0, 60000);
  const slug = slugify(String(b?.slug || title));
  if (!title || !body || !slug) return Response.json({ error: 'title and body are required.' }, { status: 400 });
  if (await one('select 1 from posts where slug=$1', [slug])) return Response.json({ error: 'A guide with this slug exists.' }, { status: 409 });
  const [row] = await q("insert into posts (title,slug,body,excerpt,category,tags,source,status) values ($1,$2,$3,$4,$5,$6,'bot','review') returning id",
    [title, slug, body, String(b.excerpt || '').slice(0, 300), String(b.category || '').slice(0, 40), String(b.tags || '').slice(0, 200)]);
  return Response.json({ id: row.id, status: 'review' }, { status: 201 });
}
