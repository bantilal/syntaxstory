'use client';
import { useActionState, useState } from 'react';
import { confirmRecoveryEmail, removeRecoveryEmail, requestRecoveryEmail } from '@/app/(admin)/admin/actions';

/** Personal email that receives password reset codes. A new address must be confirmed with a code first. */
export default function RecoveryEmail({ current, account }: { current: string; account: string }) {
  const [email, setEmail] = useState('');
  const [ask, askRun, asking] = useActionState(requestRecoveryEmail, null);
  const [confirm, confirmRun, confirming] = useActionState(confirmRecoveryEmail, null);
  const pending = !!ask?.ok && !confirm?.ok;
  return (
    <section className="card">
      <h3>Recovery email</h3>
      <p className="small muted">Password reset codes and password change notices go here. Use a personal address you can always open. It is only visible in the admin area.</p>
      <p>{current ? <>Now: <b>{current}</b></> : <>Not set. Codes go to your account email <b>{account}</b>.</>}</p>
      <form action={askRun} data-own-busy>
        <fieldset disabled={asking || confirming} className="bare">
          <div className="field"><label htmlFor="rec-email">{current ? 'Change recovery email' : 'Personal email'}</label><input id="rec-email" name="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div className="field"><label htmlFor="rec-pass">Your password</label><input id="rec-pass" name="current" type="password" className="input" autoComplete="current-password" required /></div>
          <button className="btn">{asking ? 'Sending...' : 'Send confirmation code'}</button>
        </fieldset>
        {ask?.error && <p className="error" role="alert">{ask.error}</p>}
        {pending && <p className="small muted" role="status">{ask?.ok}</p>}
      </form>
      {pending && (
        <form action={confirmRun} data-own-busy style={{ marginTop: 12 }}>
          <fieldset disabled={confirming} className="bare">
            <div className="field"><label htmlFor="rec-code">6 digit code</label><input id="rec-code" name="code" className="input nums" inputMode="numeric" maxLength={6} autoComplete="one-time-code" required /></div>
            <div className="actions"><button className="btn primary">{confirming ? 'Please wait...' : 'Confirm and save'}</button><button type="reset" className="btn">Cancel</button></div>
          </fieldset>
          {confirm?.error && <p className="error" role="alert">{confirm.error}</p>}
        </form>
      )}
      {confirm?.ok && <p role="status">{confirm.ok}</p>}
      {current && <form action={removeRecoveryEmail} style={{ marginTop: 12 }}><button className="btn sm">Remove recovery email</button></form>}
    </section>
  );
}
