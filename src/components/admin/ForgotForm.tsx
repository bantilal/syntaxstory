'use client';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { requestAdminReset, resetAdminPassword } from '@/app/(admin)/admin/actions';

/** Two steps: ask for a code, then enter the code with a new password. Nothing is sent until a button is pressed. */
export default function ForgotForm() {
  const [email, setEmail] = useState('');
  const [ask, askRun, asking] = useActionState(requestAdminReset, null);
  const [reset, resetRun, resetting] = useActionState(resetAdminPassword, null);
  const codeSent = !!ask?.ok;
  if (reset?.ok) {
    return (
      <div>
        <p role="status">{reset.ok}</p>
        <Link className="btn primary block" href="/admin/login/">Go to sign in</Link>
      </div>
    );
  }
  return (
    <div>
      <form action={askRun}>
        <fieldset disabled={asking || resetting} className="bare">
          <div className="field"><label htmlFor="f-email">Admin email</label>
            <input id="f-email" name="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required readOnly={codeSent} /></div>
          {!codeSent && <button className="btn primary block">{asking ? 'Sending...' : 'Send reset code'}</button>}
        </fieldset>
        {ask?.error && <p className="error" role="alert">{ask.error}</p>}
        {codeSent && <p className="small muted" role="status">{ask?.ok}</p>}
      </form>
      {codeSent && (
        <form action={resetRun} style={{ marginTop: 12 }}>
          <fieldset disabled={resetting} className="bare">
            <input type="hidden" name="email" value={email} />
            <div className="field"><label htmlFor="f-code">6 digit code</label><input id="f-code" name="code" className="input nums" inputMode="numeric" maxLength={6} autoComplete="one-time-code" required autoFocus /></div>
            <div className="field"><label htmlFor="f-next">New password <span className="muted small">(10 or more characters)</span></label><input id="f-next" name="next" type="password" className="input" minLength={10} autoComplete="new-password" required /></div>
            <button className="btn primary block">{resetting ? 'Please wait...' : 'Change password'}</button>
          </fieldset>
          {reset?.error && <p className="error" role="alert">{reset.error}</p>}
        </form>
      )}
      <p className="small" style={{ textAlign: 'center', marginTop: 16 }}><Link href="/admin/login/">Back to sign in</Link></p>
    </div>
  );
}
