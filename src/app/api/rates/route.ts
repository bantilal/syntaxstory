import { getRates } from '@/lib/rates';

export async function GET() {
  const r = await getRates();
  if (!r) return Response.json({ error: 'Live rates are not available right now. Try again in a few minutes.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  return Response.json(r, { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' } });
}
