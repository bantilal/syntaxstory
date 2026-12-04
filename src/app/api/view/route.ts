import { q } from '@/lib/db';
export async function POST(req: Request) {
  const path = (await req.text()).slice(0, 200);
  const bot = /bot|crawl|spider|preview/i.test(req.headers.get('user-agent') || '');
  if (!bot && /^\/[a-z0-9\-/]*$/.test(path) && !path.startsWith('/admin')) {
    await q('insert into page_views (day,path,views) values (current_date,$1,1) on conflict (day,path) do update set views=page_views.views+1', [path]);
  }
  return new Response(null, { status: 204 });
}
