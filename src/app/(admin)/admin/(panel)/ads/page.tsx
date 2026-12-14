import Badge from '@/components/ui/Badge';
import Topbar from '@/components/admin/Topbar';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { getSettings } from '@/lib/settings';
import { adsClient } from '@/lib/ads';
import { DEVICES, FORMATS, PAGE_GROUPS, PLACES } from '@/lib/ad-places';
import { addSlot, deleteSlot, saveAdsConfig, saveSlot } from '../../actions';

type Slot = { id: number; code: string; name: string; size: string; mobile_size: string; page_type: string; placement: string; format: string; device: string; layout_key: string; adsense_slot_id: string; is_enabled: boolean };

function Fields({ x }: { x?: Slot }) {
  return (
    <div className="adform">
      <label className="field"><span>Where it shows</span>
        <select className="input" name="placement" defaultValue={x?.placement || 'tool-top'}>{Object.entries(PLACES).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}</select></label>
      <label className="field"><span>Ad format</span>
        <select className="input" name="format" defaultValue={x?.format || 'display'}>{Object.entries(FORMATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="field"><span>Device</span>
        <select className="input" name="device" defaultValue={x?.device || 'all'}>{Object.entries(DEVICES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="field"><span>Desktop size</span><input className="input" name="size" defaultValue={x?.size || '728x90'} placeholder="728x90" /></label>
      <label className="field"><span>Mobile size</span><input className="input" name="mobile_size" defaultValue={x?.mobile_size || '320x50'} placeholder="320x50" /></label>
      <label className="field"><span>AdSense ad slot ID</span><input className="input" name="adsense_slot_id" defaultValue={x?.adsense_slot_id} placeholder="1234567890" inputMode="numeric" autoComplete="off" /></label>
      <label className="field"><span>Layout key (in-feed only)</span><input className="input" name="layout_key" defaultValue={x?.layout_key} placeholder="-fb+5w+4e-db+86" autoComplete="off" /></label>
    </div>
  );
}

export default async function Ads() {
  await requireUser('ads');
  const [slots, s] = await Promise.all([q<Slot>('select * from ad_slots order by id'), getSettings()]);
  const client = adsClient(s.adsense_id);
  const live = slots.filter((x) => x.is_enabled && x.adsense_slot_id).length;
  return (
    <>
      <Topbar title="Ads manager" sub="Add ads anywhere, no code change" />
      <section className="card">
        <h3 style={{ marginTop: 0 }}>Your AdSense account</h3>
        <p style={{ margin: 0 }}>{client ? <><Badge tone="ok">Connected</Badge> Publisher ID <b>{client}</b></> : <><Badge>Not set</Badge> Add <code>ADSENSE_CLIENT</code> in the environment (or the ID in Settings, Ads).</>}</p>
        <p className="small muted" style={{ marginBottom: 0 }}>{live} of {slots.length} ad units are live. A unit shows only when it is turned on and has an AdSense slot ID. Make the units in AdSense (Ads, By ad unit), then paste each slot ID below. Pick a spot, format and device, and the site updates at once.</p>
      </section>

      <section className="section">
        <h3>Ad units</h3>
        {slots.map((x) => (
          <details key={x.id} className="card adcard">
            <summary>
              <b>{x.name}</b> <span className="small muted">{x.code} · {PLACES[x.placement]?.[0] || 'No spot'} · {FORMATS[x.format]?.split(' (')[0]} · {DEVICES[x.device]}</span>
              {x.is_enabled && x.adsense_slot_id ? <Badge tone="ok">Live</Badge> : x.is_enabled ? <Badge>Needs slot ID</Badge> : <Badge>Off</Badge>}
            </summary>
            <form action={saveSlot}>
              <input type="hidden" name="id" value={x.id} />
              <label className="field"><span>Name</span><input className="input" name="name" defaultValue={x.name} maxLength={60} /></label>
              <Fields x={x} />
              <div className="actions">
                <label className="toggle-row" style={{ margin: 0 }}><span>On</span><input type="checkbox" className="toggle" name="is_enabled" defaultChecked={x.is_enabled} aria-label={`${x.name} on`} /></label>
                <button className="btn primary sm">Save</button><button type="reset" className="btn sm">Cancel</button>
              </div>
            </form>
            <form action={deleteSlot}><input type="hidden" name="id" value={x.id} /><button className="btn sm danger">Remove this ad unit</button></form>
          </details>
        ))}
        <details className="card adcard section"><summary><b>+ Add an ad unit</b></summary>
          <form action={addSlot}>
            <label className="field"><span>Name</span><input className="input" name="name" placeholder="Home page small banner" maxLength={60} required /></label>
            <Fields />
            <div className="actions"><button className="btn primary">Add ad unit</button><button type="reset" className="btn">Cancel</button></div>
          </form>
        </details>
      </section>

      <form action={saveAdsConfig} className="card section">
        <h3>Bottom moving strip</h3>
        <p className="small muted">Popular tools and NumSkillz run along the bottom of the site. Add up to 6 adverts of your own, one per line, as: Text shown | https://address. Do not put Google AdSense code here; Google does not allow its ads in a moving bar.</p>
        <label className="toggle-row"><span>Show the strip</span><input type="checkbox" className="toggle" name="float_banner" defaultChecked={s.float_banner === '1'} /></label>
        <textarea className="code" name="float_promos" rows={4} defaultValue={s.float_promos} placeholder="My shop offer | https://example.com/offer" aria-label="Strip adverts" />
        <div className="actions"><button className="btn primary">Save</button><button type="reset" className="btn">Cancel</button></div>
      </form>

      <div className="grid-two section">
        <form action={saveAdsConfig} className="card">
          <h3>ads.txt</h3>
          <textarea className="code" name="ads_txt" rows={4} defaultValue={s.ads_txt} placeholder="Leave empty to build it from the publisher ID" aria-label="ads.txt" />
          <div className="actions"><button className="btn primary">Save</button><button type="reset" className="btn">Cancel</button>{s.ads_txt && <Badge tone="ok">Valid</Badge>}</div>
        </form>
        <form action={saveAdsConfig} className="card">
          <h3>Consent and rules</h3>
          <label className="toggle-row"><span>Consent banner (all visitors)</span><input type="checkbox" className="toggle" name="consent_banner" defaultChecked={s.consent_banner === '1'} /></label>
          <label className="toggle-row"><span>Max ads per page group</span><input className="input sm-input" style={{ width: 80 }} type="number" name="max_ads" min={0} max={10} defaultValue={s.max_ads} /></label>
          <p className="small muted">Page groups: {Object.values(PAGE_GROUPS).join(', ')}. Ads load only after a visitor accepts cookies.</p>
          <div className="actions"><button className="btn primary">Save</button><button type="reset" className="btn">Cancel</button></div>
        </form>
      </div>
    </>
  );
}
