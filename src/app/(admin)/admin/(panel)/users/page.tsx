import Icon from '@/components/ui/Icon';
import Badge from '@/components/ui/Badge';
import Topbar, { initials } from '@/components/admin/Topbar';
import { ActionForm, Confirm } from '@/components/admin/Forms';
import { PERMISSIONS, requireUser, ROLE_NAMES, type Area, type Role } from '@/lib/auth';
import { q } from '@/lib/db';
import { ago } from '@/lib/format';
import { inviteUser, updateUser } from '../../actions';

const AREAS: [string, Area][] = [['Tools and guides', 'content'], ['SEO and redirects', 'seo'], ['Ads and consent', 'ads'], ['Users and roles', 'users'], ['Settings', 'settings']];
const ROLES = Object.keys(ROLE_NAMES) as Role[];
export default async function Users() {
  const me = await requireUser('users');
  const users = await q('select id, name, email, role, totp_enabled, last_login from users order by id');
  return (
    <>
      <Topbar title="Users and roles" sub="Who can do what" />
      <section className="card table-wrap">
        <table className="cards">
          <thead><tr><th>Member</th><th>Role</th><th>Security</th><th>Last login</th><th /></tr></thead>
          <tbody>{users.map((u) => (
            <tr key={u.id}>
              <td><div className="actions" style={{ flexWrap: 'nowrap' }}><span className="avatar">{initials(u.name)}</span><span><b>{u.name}</b><br /><span className="small muted">{u.email}</span></span></div></td>
              <td data-label="Role">{u.id === me.id ? <Badge tone="violet">{ROLE_NAMES[u.role as Role]}</Badge> : (
                <form action={updateUser} className="actions" style={{ flexWrap: 'nowrap' }}><input type="hidden" name="id" value={u.id} /><select name="role" className="input sm-input" defaultValue={u.role} aria-label={`Role of ${u.name}`}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_NAMES[r]}</option>)}</select><button className="btn sm">Save</button><button type="reset" className="btn sm">Cancel</button></form>)}</td>
              <td data-label="Security"><Badge tone={u.totp_enabled ? 'ok' : 'bad'}>{u.totp_enabled ? '2FA on' : '2FA off'}</Badge></td>
              <td data-label="Last login" className="muted">{ago(u.last_login)}</td>
              <td>{u.id !== me.id && <form action={updateUser}><input type="hidden" name="id" value={u.id} /><Confirm className="btn iconbtn danger" name="op" value="delete" aria-label={`Remove ${u.name}`} message={`Remove ${u.name}? They lose access at once.`}><Icon name="trash" size={15} /></Confirm></form>}</td>
            </tr>
          ))}</tbody>
        </table>
      </section>
      <section className="card section">
        <h3>Invite a member</h3>
        <ActionForm action={inviteUser}>
          <div className="preset-row"><input className="input" name="name" placeholder="Name" aria-label="Name" required /><input className="input" name="email" type="email" placeholder="Email" aria-label="Email" required />
            <select className="input" name="role" aria-label="Role" defaultValue="editor">{ROLES.map((r) => <option key={r} value={r}>{ROLE_NAMES[r]}</option>)}</select><button className="btn primary"><Icon name="plus" /> Invite</button></div>
        </ActionForm>
      </section>
      <section className="card table-wrap section">
        <h3>Role permissions</h3>
        <table><thead><tr><th>Area</th>{ROLES.map((r) => <th key={r}>{ROLE_NAMES[r]}</th>)}</tr></thead>
          <tbody>{AREAS.map(([label, area]) => <tr key={area}><td><b>{label}</b></td>{ROLES.map((r) => { const ok = PERMISSIONS[area].includes(r); return <td key={r} style={{ color: ok ? 'var(--ok)' : 'var(--text-muted)' }}><Icon name={ok ? 'check' : 'x'} size={15} /><span className="sr-only">{ok ? 'Yes' : 'No'}</span></td>; })}</tr>)}</tbody></table>
      </section>
    </>
  );
}
