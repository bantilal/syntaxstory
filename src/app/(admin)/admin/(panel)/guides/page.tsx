import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import Badge from '@/components/ui/Badge';
import Topbar from '@/components/admin/Topbar';
import { Confirm } from '@/components/admin/Forms';
import { allPosts, STATUS_LABEL } from '@/collections/admin';
import { requireUser } from '@/lib/auth';
import { ago } from '@/lib/format';
import { deletePost } from '../../actions';

export default async function Guides() {
  await requireUser('content');
  const posts = await allPosts();
  return (
    <>
      <Topbar title="Guides / Blog" sub={`${posts.length} guides`}><Link className="btn primary" href="/admin/guides/new/"><Icon name="plus" /> New guide</Link></Topbar>
      <section className="card table-wrap">
        <table className="cards">
          <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Updated</th><th /></tr></thead>
          <tbody>{posts.map((p) => (
            <tr key={p.id}>
              <td><b>{p.title}</b><br /><span className="small muted">/blog/{p.slug}/{p.source === 'bot' && ' · from content bot'}</span></td>
              <td data-label="Category">{p.category || '-'}</td>
              <td data-label="Status"><Badge>{STATUS_LABEL[p.status]}</Badge></td>
              <td data-label="Updated" className="muted">{ago(p.updated_at)}</td>
              <td><form action={deletePost} className="actions" style={{ flexWrap: 'nowrap' }}><input type="hidden" name="id" value={p.id} /><Link className="btn iconbtn" href={`/admin/guides/${p.id}/`} aria-label="Edit"><Icon name="pen" size={15} /></Link><Confirm className="btn iconbtn danger" aria-label="Delete" message={`Delete "${p.title}" permanently?`}><Icon name="trash" size={15} /></Confirm></form></td>
            </tr>
          ))}</tbody>
        </table>
        {!posts.length && <div className="empty">No guides yet. Create the first one.</div>}
      </section>
    </>
  );
}
