import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import Topbar, { initials } from '@/components/admin/Topbar';
import ReplyForm from '@/components/admin/ReplyForm';
import { Confirm } from '@/components/admin/Forms';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { ago } from '@/lib/format';
import { saveMessage } from '../../actions';

export default async function Messages({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requireUser('content');
  const rows = await q('select * from messages order by id desc limit 200');
  const id = Number((await searchParams).id);
  const current = rows.find((m) => m.id === id) ?? rows[0];
  return (
    <>
      <Topbar title="Messages" sub={`${rows.filter((m) => m.status === 'open').length} open · contact form`} />
      <div className="list">
        {rows.map((m) => <Link key={m.id} href={`/admin/messages/?id=${m.id}`} className="row msg-row" aria-current={m.id === current?.id ? 'page' : undefined}><span className="avatar">{initials(m.name)}</span><span className="grow">{m.name}<small>{m.body.slice(0, 90)}</small></span><span className="small muted">{ago(m.created_at)}</span>{m.status === 'open' && <span className="dot" aria-label="open" />}</Link>)}
      </div>
      {!rows.length && <div className="well empty"><b>No messages yet</b><div>New contact form messages show here.</div></div>}
      {current && (
        <section className="card section">
          <div className="kv"><span><b>{current.name}</b><br /><span className="small muted">{current.email}</span></span><span><Badge>{current.status === 'open' ? 'Open' : 'Replied'}</Badge></span></div>
          <p style={{ whiteSpace: 'pre-wrap', margin: '16px 0' }}>{current.body}</p>
          <ReplyForm key={current.id} id={current.id} email={current.email} reply={current.reply} />
          <form action={saveMessage}><input type="hidden" name="id" value={current.id} /><Confirm className="btn sm danger" name="op" value="delete" message="Delete this message permanently?">Delete message</Confirm></form>
        </section>
      )}
    </>
  );
}
