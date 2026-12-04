'use client';
import { useState } from 'react';
import Icon from '../ui/Icon';

export default function ContactForm() {
  const [state, setState] = useState<{ busy?: boolean; ok?: boolean; error?: string }>({});
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true });
    try {
      const res = await fetch('/api/contact/', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const data = await res.json();
      if (!res.ok) return setState({ error: data.error });
      form.reset(); setState({ ok: true });
    } catch { setState({ error: 'Could not send. Check your connection and try again.' }); }
  }
  return (
    <form onSubmit={send}>
      <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" className="input" required maxLength={80} placeholder="Your name" /></div>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" required maxLength={120} placeholder="you@example.com" /></div>
      <div className="field"><label htmlFor="message">Message</label><textarea id="message" name="message" className="input" required minLength={10} maxLength={4000} /></div>
      <input name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
      <div className="actions" style={{ justifyContent: 'space-between' }}>
        <span className="small muted">We reply within 2 days</span>
        <button className="btn primary" disabled={state.busy}><Icon name="mail" /> Send</button>
      </div>
      <p role="status">{state.ok && <span className="success">Message sent. Thank you.</span>}{state.error && <span className="error">{state.error}</span>}</p>
    </form>
  );
}
