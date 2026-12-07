'use client';
import { useActionState, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Icon from '../ui/Icon';
import type { State } from '@/app/(admin)/admin/actions';

export function Notice({ state }: { state: State }) {
  if (!state) return null;
  return (
    <div className={`toast glass ${state.error ? 'bad' : ''}`} role="status">
      <Icon name={state.error ? 'alert' : 'check'} />
      <div><b>{state.error ? 'Not done' : 'Saved'}</b><div className="small">{state.error || state.ok}</div>
        {state.password && <code className="code">{state.password}</code>}
        {state.codes && <pre className="code">{state.codes.join('\n')}</pre>}
      </div>
    </div>
  );
}
export function Toast() {
  const params = useSearchParams();
  const ok = params.get('ok'), err = params.get('err'), denied = params.get('denied');
  const [show, setShow] = useState(true);
  useEffect(() => { setShow(true); const t = setTimeout(() => setShow(false), 6000); return () => clearTimeout(t); }, [params]);
  const error = err || (denied ? 'Your role cannot open that page.' : '');
  if (!show || (!ok && !error)) return null;
  return <div className="toast-fixed rise"><Notice state={error ? { error } : { ok: ok! }} /></div>;
}
/** A form whose action returns a message instead of redirecting. */
export function ActionForm({ action, children, className }: { action: (s: State, f: FormData) => Promise<State>; children: React.ReactNode; className?: string }) {
  const [state, run, busy] = useActionState(action, null);
  return (
    <form className={className} action={run} data-own-busy>
      <fieldset disabled={busy} className="bare">{children}</fieldset>
      <Notice state={state} />
    </form>
  );
}
export function Confirm({ message, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { message: string }) {
  return <button {...props} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>{children}</button>;
}
