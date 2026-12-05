import { getSettings } from '@/lib/settings';
import { adsClient, adsTxtLine } from '@/lib/ads';
export const dynamic = 'force-dynamic';
export async function GET() {
  const s = await getSettings();
  // Text saved in Ads manager wins; otherwise the line is built from the publisher ID.
  const text = s.ads_txt || adsTxtLine(adsClient(s.adsense_id));
  return text ? new Response(text + '\n', { headers: { 'content-type': 'text/plain' } }) : new Response('Not found', { status: 404 });
}
