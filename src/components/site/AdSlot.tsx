// An ad box appears only when a real ad is running. AD_DEBUG=true shows empty boxes for layout checks.
import AdUnit from './AdUnit';
import { q } from '@/lib/db';
import { getSettings } from '@/lib/settings';
import { adsClient } from '@/lib/ads';

export default async function AdSlot({ code }: { code: string }) {
  const [slot] = await q('select * from ad_slots where code=$1 and is_enabled', [code]);
  if (!slot) return null;
  const s = await getSettings();
  const client = adsClient(s.adsense_id);
  const ready = Boolean(client && slot.adsense_slot_id);
  const debug = process.env.AD_DEBUG === 'true';
  if (!ready && !debug) return null;
  const [w, h] = slot.size.split('x').map(Number);
  const [mw, mh] = (slot.mobile_size || slot.size).split('x').map(Number);
  const style = { '--w': `${w}px`, '--h': `${h}px`, '--mw': `${mw}px`, '--mh': `${mh}px` } as React.CSSProperties;
  const empty = debug ? (
    <aside className="ad flat" style={style} aria-label="Advertisement">
      <strong>Advertisement</strong>
      <span>Slot {slot.code}, fixed {slot.size.replace('x', ' x ')}</span>
    </aside>
  ) : null;
  return ready ? <AdUnit client={client} slot={slot.adsense_slot_id} style={style} empty={empty} /> : empty;
}
