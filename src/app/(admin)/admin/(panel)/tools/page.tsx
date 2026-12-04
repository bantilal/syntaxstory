import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import Badge from '@/components/ui/Badge';
import Topbar from '@/components/admin/Topbar';
import { Confirm } from '@/components/admin/Forms';
import { allTools, INDEX_LABEL, STATUS_LABEL, viewsByPath } from '@/collections/admin';
import { toolPath } from '@/collections/queries';
import { requireUser } from '@/lib/auth';
import { ago } from '@/lib/format';
import { bulkTools } from '../../actions';

const PER = 8;
type Search = { q?: string; status?: string; cat?: string; page?: string };
export default async function Tools({ searchParams }: { searchParams: Promise<Search> }) {
  await requireUser('content');
  const sp = await searchParams;
  const [tools, views] = await Promise.all([allTools(), viewsByPath()]);
  const cats = [...new Set(tools.map((t) => t.category_name))];
  const base = tools.filter((t) => (!sp.q || t.name.toLowerCase().includes(sp.q.toLowerCase())) && (!sp.cat || t.category_name === sp.cat));
  const list = sp.status ? base.filter((t) => t.status === sp.status) : base;
  const pages = Math.max(1, Math.ceil(list.length / PER)), page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const shown = list.slice((page - 1) * PER, page * PER);
  const link = (patch: Search) => {
    const merged = { q: sp.q, status: sp.status, cat: sp.cat, ...patch };
    return '/admin/tools/?' + new URLSearchParams(Object.entries(merged).filter(([, v]) => v) as [string, string][]).toString();
  };
  return (
    <>
      <Topbar title="Tools" sub={`${tools.length} tools across ${cats.length} categories`}><Link className="btn primary" href="/admin/tools/new/"><Icon name="plus" /> New tool</Link></Topbar>
      <div className="toolbar">
        <form className="actions" action="/admin/tools/">
          <input className="input" name="q" defaultValue={sp.q} placeholder="Search tools" aria-label="Search tools" />
          <select className="input" name="cat" defaultValue={sp.cat ?? ''} aria-label="Category"><option value="">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
          {sp.status && <input type="hidden" name="status" value={sp.status} />}
          <button className="btn"><Icon name="filter" /> Filters</button>
        </form>
        <Link className="chip" href={link({ status: '' })} aria-current={!sp.status ? 'page' : undefined}>All {base.length}</Link>
        {['live', 'draft', 'review', 'soon'].map((x) => <Link key={x} className="chip" href={link({ status: x })} aria-current={sp.status === x ? 'page' : undefined}>{x === 'review' ? 'Review' : STATUS_LABEL[x]} {base.filter((t) => t.status === x).length}</Link>)}
      </div>
      <form action={bulkTools}>
        <div className="well actions" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
          <b className="small">Bulk actions for selected rows</b>
          <div className="actions">
            <button className="btn sm" name="op" value="publish">Publish</button><button className="btn sm" name="op" value="unpublish">Unpublish</button>
            <Confirm className="btn sm danger" name="op" value="delete" message="Delete the selected tools permanently? This cannot be undone."><Icon name="trash" size={14} /> Delete</Confirm>
          </div>
        </div>
        <section className="card table-wrap">
          <table className="cards">
            <thead><tr><th><span className="sr-only">Select</span></th><th>Tool</th><th>Category</th><th>Status</th><th>Google</th><th>Views 28d</th><th>Updated</th><th /></tr></thead>
            <tbody>
              {shown.map((t) => (
                <tr key={t.id}>
                  <td><input type="checkbox" className="checkbox" name="ids" value={t.id} aria-label={`Select ${t.name}`} /></td>
                  <td><div className="actions" style={{ flexWrap: 'nowrap' }}><span className="iconwell"><Icon name={t.icon} /></span><span><b>{t.name}</b><br /><span className="small muted">{toolPath(t)}</span></span></div></td>
                  <td data-label="Category">{t.category_name}</td>
                  <td data-label="Status"><Badge>{STATUS_LABEL[t.status]}</Badge></td>
                  <td data-label="Google"><Badge>{t.status === 'live' ? INDEX_LABEL[t.index_status] : 'Not live'}</Badge></td>
                  <td data-label="Views" className="nums">{views.get(toolPath(t)) ?? 0}</td>
                  <td data-label="Updated" className="muted">{ago(t.updated_at)}</td>
                  <td><span className="actions" style={{ flexWrap: 'nowrap' }}><Link className="btn iconbtn" href={`/admin/tools/${t.id}/`} aria-label={`Edit ${t.name}`}><Icon name="pen" size={15} /></Link>{t.status === 'live' && <Link className="btn iconbtn" href={toolPath(t)} aria-label={`View ${t.name}`}><Icon name="eye" size={15} /></Link>}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <div className="empty">No tools match.</div>}
        </section>
      </form>
      <div className="kv section small muted"><span>Showing {shown.length} of {list.length}</span>
        <span className="chips">{Array.from({ length: pages }, (_, i) => <Link key={i} className="chip" href={link({ page: String(i + 1) })} aria-current={page === i + 1 ? 'page' : undefined}>{i + 1}</Link>)}</span></div>
    </>
  );
}
