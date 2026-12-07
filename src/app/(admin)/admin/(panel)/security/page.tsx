import Topbar from '@/components/admin/Topbar';
import { ActionForm } from '@/components/admin/Forms';
import RecoveryEmail from '@/components/admin/RecoveryEmail';
import { requireUser } from '@/lib/auth';
import { changePassword, enableTotp, startTotp } from '../../actions';

export default async function Security() {
  const user = await requireUser();
  const uri = `otpauth://totp/${encodeURIComponent(`Admin:${user.email}`)}?secret=${user.totp_secret}&issuer=Admin`;
  return (
    <>
      <Topbar title="Security" sub="Your password and 2-step login" />
      <div className="split">
        <section className="card">
          <h3>2-step login</h3>
          {user.totp_enabled && <p><span className="badge ok">2FA on</span></p>}
          {!user.totp_secret && <form action={startTotp}><button className="btn primary">Set up 2-step login</button></form>}
          {user.totp_secret && (
            <ActionForm action={enableTotp}>
              {!user.totp_enabled && (
                <>
                  <p className="small">In your authenticator app, choose "enter a setup key" and paste this key (time based):</p>
                  <code className="code" style={{ display: 'block', wordBreak: 'break-all' }}>{user.totp_secret}</code>
                  <p className="small"><a href={uri}>Open in authenticator app</a></p>
                  <div className="field"><label htmlFor="code">6-digit code</label><input id="code" name="code" className="input" inputMode="numeric" maxLength={6} required /></div>
                  <button className="btn primary">Turn on</button>
                </>
              )}
            </ActionForm>
          )}
        </section>
        <RecoveryEmail current={user.recovery_email} account={user.email} />
        <section className="card">
          <h3>Change password</h3>
          <ActionForm action={changePassword}>
            <div className="field"><label htmlFor="current">Current password</label><input id="current" name="current" type="password" className="input" autoComplete="current-password" required /></div>
            <div className="field"><label htmlFor="next">New password</label><input id="next" name="next" type="password" className="input" autoComplete="new-password" minLength={10} required /></div>
            <div className="actions"><button className="btn primary">Change password</button><button type="reset" className="btn">Cancel</button></div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
