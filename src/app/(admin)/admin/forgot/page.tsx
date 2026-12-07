import { redirect } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import ForgotForm from '@/components/admin/ForgotForm';
import { one } from '@/lib/db';
import { getSettings } from '@/lib/settings';

export const metadata = { title: 'Forgot admin password', robots: { index: false, follow: false } };

export default async function Forgot() {
  if (!(await one('select 1 from users limit 1'))) redirect('/admin/setup/');
  const s = await getSettings();
  return (
    <main className="login">
      <span className="orb" /><span className="orb violet" />
      <div className="glass">
        <div className="brand" style={{ justifyContent: 'center' }}><span className="iconwell"><Icon name="layers" /></span>{s.site_name} Admin</div>
        <div style={{ textAlign: 'center', margin: '20px 0' }}><h1 style={{ fontSize: 22, margin: 0 }}>Forgot password</h1><div className="small muted">We email a 6 digit code to your recovery email</div></div>
        <ForgotForm />
      </div>
    </main>
  );
}
