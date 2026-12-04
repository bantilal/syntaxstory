import Badge from '@/components/ui/Badge';
import Topbar from '@/components/admin/Topbar';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { getSettings } from '@/lib/settings';
import { addSlot, saveAdsConfig, saveSlot } from '../../actions';

const PAGES: Record<string, string> = { tool: 'Tool pages', hub: 'Category hubs', guide: 'Guides' };
export default async function Ads() {
  await requireUser('ads');
  const [slots, s] = await Promise.all([q('select * from ad_slots order by id'), getSettings()]);
  return (
    <>
      <Topbar title="Ads manager" sub="Slots, ads.txt and consent" />
      <div className="ads-grid">
        <section className="card">
          <h3>Slot map: tool page</h3>
          <div className="well slotmap"><b className="small">Header</b><div>SLOT A</div><div className="solid">TOOL</div><div>SLOT B</div><div>SLOT C</div></div>
          <p className="small muted">Max {s.max_ads} slots. The tool is never pushed below the fold.</p>
        </section>
        <section className="card">
          <h3>Slots</h3>
          <div className="table-wrap"><table className="cards">
            <thead><tr><th>Slot</th><th>Position</th><th>Size</th><th>Pages</th><th>AdSense slot ID / On</th></tr></thead>
            <tbody>{slots.map((x) => (
              <tr key={x.id}>
                <td><b>{x.code}</b></td><td data-label="Position">{x.name}</td><td data-label="Size">{x.size.replace('x', ' × ')}</td><td data-label="Pages">{PAGES[x.page_type]}</td>
                <td><form action={saveSlot} className="actions" style={{ flexWrap: 'nowrap' }}>
                  <input type="hidden" name="id" value={x.id} />
                  <input className="input sm-input" name="adsense_slot_id" defaultValue={x.adsense_slot_id} placeholder="1234567890" aria-label={`AdSense ID for slot ${x.code}`} />
                  <input type="checkbox" className="toggle" name="is_enabled" defaultChecked={x.is_enabled} aria-label={`Slot ${x.code} on`} />
                  <button className="btn sm">Save</button>
                </form></td>
              </tr>
            ))}</tbody>
          </table></div>
          <details className="section"><summary className="btn sm">+ Add slot</summary>
            <form action={addSlot} className="preset-row section">
              <input className="input" name="code" placeholder="Code" aria-label="Code" maxLength={2} required />
              <input className="input" name="name" placeholder="Position" aria-label="Position" required />
              <input className="input" name="size" placeholder="300x250" aria-label="Size" required />
              <select className="input" name="page_type" aria-label="Pages">{Object.entries(PAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <button className="btn sm">Add</button>
            </form>
          </details>
        </section>
      </div>
      <div className="grid-two section">
        <form action={saveAdsConfig} className="card">
          <h3>ads.txt</h3>
          <textarea className="code" name="ads_txt" rows={4} defaultValue={s.ads_txt} placeholder="google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0" aria-label="ads.txt" />
          <div className="actions"><button className="btn primary">Save</button>{s.ads_txt && <Badge tone="ok">Valid</Badge>}</div>
        </form>
        <form action={saveAdsConfig} className="card">
          <h3>Consent and rules</h3>
          <label className="toggle-row"><span>Consent banner (all visitors)</span><input type="checkbox" className="toggle" name="consent_banner" defaultChecked={s.consent_banner === '1'} /></label>
          <label className="toggle-row"><span>Max ads per page</span><input className="input sm-input" style={{ width: 80 }} type="number" name="max_ads" min={0} max={3} defaultValue={s.max_ads} /></label>
          <div className="toggle-row"><span>Distance to buttons</span><b>24 px+</b></div>
          <button className="btn">Save</button>
        </form>
      </div>
    </>
  );
}
