// FLAT, labeled, fixed size (CLS safe). Real AdSense loads only after consent.
import AdUnit from './AdUnit';
import { q } from '@/lib/db';
import { getSettings } from '@/lib/settings';

export default async function AdSlot({ code }: { code: string }) {
  const [slot] = await q('select * from ad_slots where code=$1 and is_enabled', [code]);
  if (!slot) return null;
  const s = await getSettings();
  const ready = s.adsense_id && slot.adsense_slot_id;
  // In production an unconfigured slot renders nothing, so visitors never see empty boxes.
  if (!ready && process.env.NODE_ENV === 'production') return null;
  const [w, h] = slot.size.split('x').map(Number);
  const [mw, mh] = (slot.mobile_size || slot.size).split('x').map(Number);
  const style = { '--w': `${w}px`, '--h': `${h}px`, '--mw': `${mw}px`, '--mh': `${mh}px` } as React.CSSProperties;
  return (
    <aside className="ad flat" style={style} aria-label="Advertisement">
      <strong>Advertisement</strong>
      {ready ? <AdUnit client={s.adsense_id} slot={slot.adsense_slot_id} /> : <span>Slot {slot.code}, fixed {slot.size.replace('x', ' x ')}</span>}
    </aside>
  );
}
