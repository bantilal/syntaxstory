import Link from 'next/link';
import Icon from '../ui/Icon';
import { attention } from '@/collections/admin';
import { requireUser, ROLE_NAMES } from '@/lib/auth';
import { logout } from '@/app/(admin)/admin/actions';

export const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

export default async function Topbar({ title, sub, children }: { title: string; sub: string; children?: React.ReactNode }) {
  const [user, items] = await Promise.all([requireUser(), attention()]);
  return (
    <header className="topbar">
      <div><h1>{title}</h1><div className="small muted">{sub}</div></div>
      <div className="tools">
        {children}
        <details className="menu">
          <summary className="btn iconbtn" aria-label={`Notifications, ${items.length}`}><Icon name="bell" /></summary>
          <div className="glass rise">
            <div className="kv"><b>Notifications</b><span className="badge teal">{items.length} new</span></div>
            {items.map((i) => <Link key={i.title + i.note} href={i.href} className="row"><Icon name={i.icon} /><span className="grow">{i.title}<small>{i.note}</small></span></Link>)}
            {!items.length && <div className="empty small">All clear.</div>}
          </div>
        </details>
        <details className="menu">
          <summary className="avatar" aria-label="Account">{initials(user.name)}</summary>
          <div className="glass rise">
            <div><b>{user.name}</b><div className="small muted">{ROLE_NAMES[user.role]} · {user.email}</div></div>
            <Link className="row" href="/admin/security/"><Icon name="lock" /> Security</Link>
            <Link className="row" href="/"><Icon name="eye" /> View site</Link>
            <form action={logout}><button className="btn block">Sign out</button></form>
          </div>
        </details>
      </div>
    </header>
  );
}
