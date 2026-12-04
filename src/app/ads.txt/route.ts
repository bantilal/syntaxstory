import { getSettings } from '@/lib/settings';
export const dynamic = 'force-dynamic';
export async function GET() {
  const s = await getSettings();
  return s.ads_txt ? new Response(s.ads_txt + '\n', { headers: { 'content-type': 'text/plain' } }) : new Response('Not found', { status: 404 });
}
