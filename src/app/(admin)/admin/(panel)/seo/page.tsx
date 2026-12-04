import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import Badge from '@/components/ui/Badge';
import Topbar from '@/components/admin/Topbar';
import { INDEX_LABEL, seoRows } from '@/collections/admin';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { refreshSitemap, saveSeo } from '../../actions';

const Meter = ({ n, min, max }: { n: number; min: number; max: number }) => <><span className={`meter ${n < min || n > max ? 'warn' : ''}`}><i style={{ width: `${Math.min(100, (n / max) * 100)}%` }} /></span>{n}</>;

export default async function Seo({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  await requireUser('seo');
  const edit = (await searchParams).edit;
  const [rows, redirects] = await Promise.all([seoRows(), q<{ n: string }>('select count(*) as n from redirects')]);
  const tools = rows.filter((r) => r.kind === 'tools' && r.live);
  const row = rows.find((r) => `${r.kind}-${r.id}` === edit);
  const stats = [[`${tools.filter((r) => r.index_status === 'indexed').length} / ${tools.length}`, 'Indexed'], [rows.filter((r) => r.live && !r.description).length, 'Missing meta'], [rows.filter((r) => r.live && r.title.length > 65).length, 'Titles too long'], [redirects[0].n, 'Redirects']];
  return (
    <>
      <Topbar title="SEO manager" sub="Titles, meta, schema and index status" />
      <div className="stats">{stats.map(([v, l]) => <div key={l} className="card stat"><b>{v}</b><span className="small muted">{l}</span></div>)}</div>
      <div className="actions" style={{ marginBottom: 20 }}>
        <form action={refreshSitemap} className="inline"><button className="btn"><Icon name="search" /> Refresh sitemap</button></form>
        <a className="btn" href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">Submit to Search Console</a>
        <a className="btn" href="/sitemap.xml" target="_blank">Open sitemap.xml</a>
      </div>
      {row && (
        <form key={edit} action={saveSeo} className="card" style={{ marginBottom: 20 }}>
          <h3>{row.path}</h3>
          <input type="hidden" name="kind" value={row.kind} /><input type="hidden" name="id" value={row.id} /><input type="hidden" name="path" value={row.path} />
          <div className="field"><label htmlFor="t">Title</label><input id="t" name="seo_title" className="input" maxLength={100} defaultValue={row.title} /></div>
          <div className="field"><label htmlFor="d">Meta description</label><textarea id="d" name="seo_description" className="input" maxLength={220} defaultValue={row.description} /></div>
          {row.kind === 'tools' && <div className="field"><label htmlFor="g">Google status (as seen in Search Console)</label><select id="g" name="index_status" className="input" defaultValue={row.index_status}>{Object.entries(INDEX_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>}
          <div className="actions"><button className="btn primary">Save</button><Link className="btn" href="/admin/seo/">Cancel</Link></div>
        </form>
      )}
      <section className="card table-wrap">
        <table className="cards">
          <thead><tr><th>Page</th><th>Title</th><th>Meta</th><th>Schema</th><th>Google</th><th /></tr></thead>
          <tbody>{rows.filter((r) => r.live).map((r) => (
            <tr key={`${r.kind}-${r.id}`}>
              <td><b>{r.path}</b></td>
              <td data-label="Title"><Meter n={r.title.length} min={25} max={65} /></td>
              <td data-label="Meta"><Meter n={r.description.length} min={50} max={160} /></td>
              <td data-label="Schema"><Badge>{r.kind !== 'tools' || r.faqs ? 'OK' : 'Check'}</Badge></td>
              <td data-label="Google">{r.kind === 'tools' ? <Badge>{INDEX_LABEL[r.index_status]}</Badge> : '-'}</td>
              <td><Link className="btn iconbtn" href={`/admin/seo/?edit=${r.kind}-${r.id}`} aria-label={`Edit SEO of ${r.path}`}><Icon name="pen" size={15} /></Link></td>
            </tr>
          ))}</tbody>
        </table>
      </section>
    </>
  );
}
