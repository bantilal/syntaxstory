import Link from 'next/link';
import { redirect } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import { ActionForm } from '@/components/admin/Forms';
import { login } from '../actions';
import { one } from '@/lib/db';
import { getSettings } from '@/lib/settings';

export default async function Login() {
  if (!(await one('select 1 from users limit 1'))) redirect('/admin/setup/');
  const s = await getSettings();
  return (
    <main className="login">
      <span className="orb" /><span className="orb violet" />
      <div className="glass">
        <div className="brand" style={{ justifyContent: 'center' }}><span className="iconwell"><Icon name="layers" /></span>{s.site_name} Admin</div>
        <div style={{ textAlign: 'center', margin: '20px 0' }}><h1 style={{ fontSize: 22, margin: 0 }}>Sign in</h1><div className="small muted">Authorized team only</div></div>
        <ActionForm action={login}>
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" autoComplete="username" required /></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" className="input" autoComplete="current-password" required /></div>
          <div className="kv small" style={{ marginBottom: 16 }}><label><input type="checkbox" className="checkbox" name="keep" /> Keep me signed in</label><Link href="/admin/forgot/">Forgot password?</Link></div>
          <button className="btn primary block">Sign in</button>
        </ActionForm>
      </div>
    </main>
  );
}
