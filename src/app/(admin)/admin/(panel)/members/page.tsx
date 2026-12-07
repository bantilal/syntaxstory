import Icon from '@/components/ui/Icon';
import Badge from '@/components/ui/Badge';
import Topbar, { initials } from '@/components/admin/Topbar';
import { Confirm } from '@/components/admin/Forms';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { ago } from '@/lib/format';
import { updateMember } from '../../actions';

type Row = { id: number; name: string; email: string; verified: boolean; blocked: boolean; created_at: Date; last_login: Date | null; pages: string; views: string; scans: string; clicks: string };
const stat = (kind: string) => `coalesce((select sum(s.count) from profile_stats s join profiles p on p.slug=s.slug where p.member_id=m.id and s.kind='${kind}'),0)`;

export default async function Members({ searchParams }: { searchParams: Promise<{ q?: string; show?: string; ok?: string; err?: string }> }) {
  await requireUser('users');
  const { q: search = '', show = 'all' } = await searchParams;
  const rows = await q<Row>(`select m.id, m.name, m.email, m.verified, m.blocked, m.created_at, m.last_login,
      (select count(*) from profiles p where p.member_id=m.id) as pages, ${stat('view')} as views, ${stat('scan')} as scans, ${stat('click')} as clicks
    from members m where ($1 = '' or m.name ilike '%' || $1 || '%' or m.email ilike '%' || $1 || '%')
      and ($2 = 'all' or ($2 = 'verified' and m.verified) or ($2 = 'pending' and not m.verified) or ($2 = 'blocked' and m.blocked))
    order by m.created_at desc limit 200`, [search.slice(0, 80), show]);
  const pages = await q<{ slug: string; name: string; member_id: number; views: number }>('select slug, name, member_id, views from profiles where member_id is not null order by created_at');
  const [t] = await q<{ total: string; verified: string; pending: string; blocked: string; pages: string; scans: string }>(`select
    (select count(*) from members) as total, (select count(*) from members where verified) as verified, (select count(*) from members where not verified) as pending,
    (select count(*) from members where blocked) as blocked, (select count(*) from profiles where member_id is not null) as pages,
    (select coalesce(sum(count),0) from profile_stats where kind='scan') as scans`);
  const cards: [string, string][] = [['Members', t.total], ['Verified', t.verified], ['Waiting for code', t.pending], ['Blocked', t.blocked], ['Link pages', t.pages], ['QR scans', t.scans]];
  const tabs: [string, string][] = [['all', 'All'], ['verified', 'Verified'], ['pending', 'Waiting'], ['blocked', 'Blocked']];
  return (
    <>
      <Topbar title="Site members" sub="People who signed up to make link pages" />
      <div className="grid four">{cards.map(([k, v]) => <div key={k} className="card"><div className="label">{k.toUpperCase()}</div><b className="big2 nums">{v}</b></div>)}</div>
      <form className="card section actions" method="get">
        <input className="input" name="q" defaultValue={search} placeholder="Search name or email" aria-label="Search members" style={{ maxWidth: 320 }} />
        <select className="input" name="show" defaultValue={show} aria-label="Filter" style={{ maxWidth: 180 }}>{tabs.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <button className="btn">Search</button>
      </form>
      <section className="card table-wrap section">
        <table className="cards">
          <thead><tr><th>Member</th><th>Status</th><th>Joined</th><th>Last login</th><th>Pages</th><th>Views</th><th>Scans</th><th>Taps</th><th /></tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id}>
                <td><div className="actions" style={{ flexWrap: 'nowrap' }}><span className="avatar">{initials(m.name)}</span><span><b>{m.name}</b><br /><span className="small muted">{m.email}</span>
                  {pages.filter((p) => p.member_id === m.id).map((p) => (
                    <span key={p.slug} className="small" style={{ display: 'block' }}><a href={`/u/${p.slug}/`} target="_blank" rel="noopener">/u/{p.slug}/</a> <span className="muted">({p.views} views)</span>
                      <form action={updateMember} style={{ display: 'inline' }}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="slug" value={p.slug} /><Confirm className="btn sm" name="op" value="page" message={`Delete the page /u/${p.slug}/? Its link and QR stop working.`}>Delete page</Confirm></form></span>
                  ))}</span></div></td>
                <td data-label="Status">{m.blocked ? <Badge tone="bad">Blocked</Badge> : m.verified ? <Badge tone="ok">Verified</Badge> : <Badge>Waiting for code</Badge>}</td>
                <td data-label="Joined" className="muted">{ago(m.created_at)}</td>
                <td data-label="Last login" className="muted">{m.last_login ? ago(m.last_login) : 'Never'}</td>
                <td data-label="Pages" className="nums">{m.pages}</td><td data-label="Views" className="nums">{m.views}</td><td data-label="Scans" className="nums">{m.scans}</td><td data-label="Taps" className="nums">{m.clicks}</td>
                <td>
                  <form action={updateMember} className="actions" style={{ flexWrap: 'nowrap' }}><input type="hidden" name="id" value={m.id} />
                    {m.blocked ? <button className="btn sm" name="op" value="unblock">Unblock</button> : <Confirm className="btn sm" name="op" value="block" message={`Block ${m.email}? They are signed out and cannot sign in.`}>Block</Confirm>}
                    <Confirm className="btn iconbtn danger" name="op" value="delete" aria-label={`Delete ${m.name}`} message={`Delete ${m.email} and all their pages? This cannot be undone.`}><Icon name="trash" size={15} /></Confirm>
                  </form>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={9} className="muted">No members found.</td></tr>}
          </tbody>
        </table>
      </section>
    </>
  );
}
