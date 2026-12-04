import { redirect } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import { ActionForm } from '@/components/admin/Forms';
import { verifyCode } from '../../actions';
import { currentSession } from '@/lib/auth';

export default async function Verify() {
  const user = await currentSession();
  if (!user) redirect('/admin/login/');
  if (user.verified) redirect('/admin/dashboard/');
  return (
    <main className="login">
      <span className="orb" /><span className="orb violet" />
      <div className="glass" style={{ textAlign: 'center' }}>
        <span className="iconwell" style={{ margin: '0 auto 12px' }}><Icon name="shield" /></span>
        <h1 style={{ fontSize: 22 }}>Two-step check</h1>
        <p className="small muted">Enter the 6-digit code from your authenticator app. Lost your device? Type a recovery code instead.</p>
        <ActionForm action={verifyCode}>
          <input name="code" className="input otp" autoComplete="one-time-code" aria-label="Code" required autoFocus />
          <button className="btn primary block" style={{ marginTop: 16 }}>Verify</button>
        </ActionForm>
      </div>
    </main>
  );
}
