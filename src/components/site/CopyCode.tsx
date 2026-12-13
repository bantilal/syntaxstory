'use client';
// Reads the code from the part after "#", removes it from the address bar and history, and copies it.
import { useEffect, useState } from 'react';

export default function CopyCode() {
  const [code, setCode] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');

  useEffect(() => {
    const read = () => {
      const found = /^#(\d{6})$/.exec(location.hash)?.[1];
      if (found) { setCode(found); setState('idle'); history.replaceState(null, '', location.pathname); }
      else setCode((c) => c ?? '');
    };
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);

  async function copy() {
    try { await navigator.clipboard.writeText(code!); setState('copied'); }
    catch { setState('manual'); }
  }

  if (code === null) return null;
  return (
    <div className="card lg copycode-box">
      {code ? (
        <>
          <h1>Your code</h1>
          <p className="copycode-digits nums">{code}</p>
          <button type="button" className="btn primary" onClick={copy}>{state === 'copied' ? 'Copied' : 'Copy code'}</button>
          <p role="status">
            {state === 'copied' && 'Now go back to the sign-up or reset screen and paste it.'}
            {state === 'manual' && 'Copying was blocked. Press and hold the code to copy it.'}
          </p>
        </>
      ) : (
        <>
          <h1>No code here</h1>
          <p>Open the newest email from us and press &quot;Copy code&quot; again, or type the 6 digits from the email.</p>
          <a className="btn primary" href="/account/">Go to my account</a>
        </>
      )}
    </div>
  );
}
