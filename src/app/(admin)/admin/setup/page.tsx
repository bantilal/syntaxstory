import { redirect } from 'next/navigation';
import { ActionForm } from '@/components/admin/Forms';
import { setupOwner } from '../actions';
import { one } from '@/lib/db';

export default async function Setup() {
  if (await one('select 1 from users limit 1')) redirect('/admin/login/');
  return (
    <main className="login">
      <span className="orb" /><span className="orb violet" />
      <div className="glass">
        <h1 style={{ fontSize: 22 }}>Create the owner account</h1>
        <p className="small muted">Shown only once, before any account exists.</p>
        <ActionForm action={setupOwner}>
          <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" className="input" required /></div>
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" required /></div>
          <div className="field"><label htmlFor="password">Password (10 or more characters)</label><input id="password" name="password" type="password" className="input" minLength={10} autoComplete="new-password" required /></div>
          {process.env.NODE_ENV === 'production' && <div className="field"><label htmlFor="token">Setup token</label><input id="token" name="token" type="password" className="input" required /></div>}
          <button className="btn primary block">Create account</button>
        </ActionForm>
      </div>
    </main>
  );
}
