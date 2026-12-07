// Public: the ad unit for one spot, used by the Generate button flow (client side).
import { NextResponse } from 'next/server';
import { loadSlots } from '@/components/site/AdSlot';
import { getSettings } from '@/lib/settings';
import { adsClient } from '@/lib/ads';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const place = new URL(req.url).searchParams.get('place') || '';
  const s = await getSettings(), client = adsClient(s.adsense_id);
  const slot = (await loadSlots()).find((x) => x.placement === place && x.adsense_slot_id);
  if (!client || !slot) return NextResponse.json({ ad: null });
  return NextResponse.json({ ad: { client, slot: slot.adsense_slot_id, format: slot.format, layoutKey: slot.layout_key, device: slot.device, size: slot.size, mobileSize: slot.mobile_size } });
}
