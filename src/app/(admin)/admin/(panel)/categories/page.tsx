import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import Badge from '@/components/ui/Badge';
import Topbar from '@/components/admin/Topbar';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { moveCategory, saveCategory } from '../../actions';

export default async function Categories({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  await requireUser('content');
  const edit = (await searchParams).edit;
  const cats = await q('select c.*, (select count(*) from tools t where t.category_id=c.id) as tools from categories c order by sort_order, id');
  const current = edit === 'new' ? ({} as any) : cats.find((c) => String(c.id) === edit);
  const field = (name: string, label: string, max: number, area = false) => (
    <div className="field"><label htmlFor={name}>{label}</label>{area ? <textarea id={name} name={name} className="input" maxLength={max} defaultValue={current?.[name] ?? ''} /> : <input id={name} name={name} className="input" maxLength={max} defaultValue={current?.[name] ?? ''} />}</div>
  );
  return (
    <>
      <Topbar title="Categories" sub="Hub pages and order"><Link className="btn primary" href="/admin/categories/?edit=new"><Icon name="plus" /> New</Link></Topbar>
      <div className="list">
        {cats.map((c, i) => (
          <div key={c.id} className="row">
            <form action={moveCategory} className="actions" style={{ flexWrap: 'nowrap', gap: 6 }}>
              <input type="hidden" name="id" value={c.id} />
              <button className="btn sm" name="dir" value="up" disabled={i === 0} aria-label={`Move ${c.name} up`}><Icon name="up" size={14} /></button>
              <button className="btn sm" name="dir" value="down" disabled={i === cats.length - 1} aria-label={`Move ${c.name} down`}><Icon name="down" size={14} /></button>
            </form>
            <span className="iconwell"><Icon name={c.icon} /></span>
            <span className="grow">{c.name}<small>/{c.slug}/ · {Number(c.tools)} tools</small></span>
            <Badge>{c.is_active ? 'Live' : 'Draft'}</Badge>
            <Link className="btn iconbtn" href={`/admin/categories/?edit=${c.id}`} aria-label={`Edit ${c.name}`}><Icon name="pen" size={15} /></Link>
          </div>
        ))}
      </div>
      {current && (
        <form key={edit} action={saveCategory} className="card section">
          <h3>{current.id ? `Edit hub page: ${current.name}` : 'New category'}</h3>
          <input type="hidden" name="id" value={current.id ?? 0} />
          <div className="pair">{field('name', 'Name', 40)}{field('slug', 'URL', 40)}</div>
          {field('h1', 'Page heading', 80)}{field('description', 'Intro text', 400, true)}{field('note', 'About box text', 600, true)}
          {field('seo_title', 'SEO title', 100)}{field('seo_description', 'Meta description', 220, true)}
          <div className="field"><label htmlFor="icon">Icon</label><select id="icon" name="icon" className="input" defaultValue={current.icon ?? 'folder'}>{['calculator', 'image', 'file', 'text', 'users', 'folder', 'chart'].map((i) => <option key={i}>{i}</option>)}</select></div>
          <label className="toggle-row"><span>Visible on site</span><input type="checkbox" className="toggle" name="is_active" defaultChecked={current.is_active ?? true} /></label>
          <div className="actions"><button className="btn primary">Save</button><Link className="btn" href="/admin/categories/">Cancel</Link></div>
        </form>
      )}
    </>
  );
}
