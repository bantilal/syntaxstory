import Link from 'next/link';
import Topbar, { initials } from '@/components/admin/Topbar';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { ago } from '@/lib/format';

const FILTERS: [string, string][] = [['', 'All'], ['content', 'Content'], ['seo', 'SEO'], ['ads', 'Ads'], ['users', 'Users'], ['settings', 'Settings']];
export default async function Audit({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  await requireUser('users');
  const area = (await searchParams).area ?? '';
  const rows = await q(`select a.*, u.name from audit_log a left join users u on u.id=a.user_id where ($1='' or a.area=$1) order by a.id desc limit 100`, [area]);
  return (
    <>
      <Topbar title="Audit log" sub="Who changed what" />
      <div className="chips">{FILTERS.map(([k, l]) => <Link key={l} className="chip" href={k ? `/admin/audit/?area=${k}` : '/admin/audit/'} aria-current={area === k ? 'page' : undefined}>{l}</Link>)}</div>
      <section className="card section">
        {rows.map((r) => <div key={r.id} className="toggle-row"><span className="avatar">{initials(r.name || '?')}</span><span style={{ flex: 1 }}>{r.action}<br /><span className="small muted">{r.target}</span></span>{r.badge && <span className="badge teal">{r.badge}</span>}<span className="small muted">{ago(r.created_at)}</span></div>)}
        {!rows.length && <div className="empty">Nothing recorded yet.</div>}
      </section>
      <p className="small muted">Content changes keep versions that can be restored from the editor.</p>
    </>
  );
}
