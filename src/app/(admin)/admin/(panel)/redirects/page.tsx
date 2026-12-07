import Icon from '@/components/ui/Icon';
import Topbar from '@/components/admin/Topbar';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { deleteRedirect, saveRedirect } from '../../actions';

export default async function Redirects() {
  await requireUser('seo');
  const rows = await q('select * from redirects order by id desc');
  return (
    <>
      <Topbar title="Redirects" sub="301 and 302" />
      <form action={saveRedirect} className="well">
        <div className="pair">
          <div className="field"><label htmlFor="from">From</label><input id="from" name="from" className="input" placeholder="/old-emi/" required /></div>
          <div className="field"><label htmlFor="to">To</label><input id="to" name="to" className="input" placeholder="/finance/emi-calculator/" required /></div>
        </div>
        <div className="actions" style={{ justifyContent: 'space-between' }}>
          <span className="chips"><label className="chip"><input type="radio" name="code" value="301" defaultChecked /> 301</label><label className="chip"><input type="radio" name="code" value="302" /> 302</label></span>
          <span className="actions"><button className="btn primary">Add redirect</button><button type="reset" className="btn">Cancel</button></span>
        </div>
      </form>
      <section className="card table-wrap section">
        <table><thead><tr><th>From</th><th>To</th><th>Type</th><th /></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id}><td className="muted">{r.from_path}</td><td><b>{r.to_path}</b></td><td>{r.code}</td><td><form action={deleteRedirect}><input type="hidden" name="id" value={r.id} /><button className="btn iconbtn" aria-label={`Remove ${r.from_path}`}><Icon name="trash" size={15} /></button></form></td></tr>)}</tbody></table>
        {!rows.length && <div className="empty">No redirects yet.</div>}
      </section>
      <p className="small muted">Changing a live page URL adds a 301 here automatically.</p>
    </>
  );
}
