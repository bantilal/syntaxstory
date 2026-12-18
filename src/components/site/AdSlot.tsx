// Shows every ad unit the admin assigned to this spot. A box appears only when a real ad is
// running. AD_DEBUG=true shows empty boxes for layout checks.
import AdUnit from './AdUnit';
import { q } from '@/lib/db';
import { memo } from '@/lib/cache';
import { getSettings } from '@/lib/settings';
import { adsClient } from '@/lib/ads';
import { adAllowed } from '@/lib/ad-policy';

export type SlotRow = { id: number; code: string; size: string; mobile_size: string; adsense_slot_id: string; format: string; device: string; layout_key: string; placement: string };
export const loadSlots = () => memo('ad-slots', () => q<SlotRow>('select * from ad_slots where is_enabled and placement <> \'\' order by id'));

export function unitStyle(slot: Pick<SlotRow, 'size' | 'mobile_size'>) {
  const [w, h] = slot.size.split('x').map(Number);
  const [mw, mh] = (slot.mobile_size || slot.size).split('x').map(Number);
  return { '--w': `${w}px`, '--h': `${h}px`, '--mw': `${mw}px`, '--mh': `${mh}px` } as React.CSSProperties;
}

export default async function AdSlot({ place, words }: { place: string; words?: number }) {
  // Ads only on pages with enough own text (see lib/ad-policy.ts).
  if (!adAllowed(place, words)) return null;
  const slots = (await loadSlots()).filter((x) => x.placement === place);
  if (!slots.length) return null;
  const s = await getSettings();
  const client = adsClient(s.adsense_id);
  const debug = process.env.AD_DEBUG === 'true';
  return (
    <>
      {slots.map((slot) => {
        const ready = Boolean(client && slot.adsense_slot_id);
        if (!ready && !debug) return null;
        const style = unitStyle(slot);
        const empty = debug ? (
          <aside className="ad flat" style={style} aria-label="Advertisement">
            <strong>Advertisement</strong>
            <span>{slot.code} · {slot.format} · {slot.device} · {slot.size.replace('x', ' x ')}</span>
          </aside>
        ) : null;
        return ready ? <AdUnit key={slot.id} client={client} slot={slot.adsense_slot_id} format={slot.format} layoutKey={slot.layout_key} device={slot.device} style={style} empty={empty} /> : <div key={slot.id}>{empty}</div>;
      })}
    </>
  );
}
