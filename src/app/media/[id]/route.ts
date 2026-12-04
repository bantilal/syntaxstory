import { one } from '@/lib/db';
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const m = Number.isInteger(id) ? await one('select mime, data from media where id=$1', [id]) : undefined;
  if (!m) return new Response('Not found', { status: 404 });
  return new Response(Buffer.from(m.data, 'base64'), { headers: { 'content-type': m.mime, 'cache-control': 'public, max-age=31536000, immutable' } });
}
