// Sends one email through Resend (https://resend.com) using plain fetch. Set RESEND_API_KEY and MAIL_FROM.
// In local development, with no key, the message is printed in the terminal so you can still test.
export async function sendMail(to: string, subject: string, text: string, html?: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const key = process.env.RESEND_API_KEY, from = process.env.MAIL_FROM;
  if (!key || !from) {
    if (process.env.NODE_ENV !== 'production') { console.log(`\n[mail to ${to}] ${subject}\n${text}\n`); return { ok: true }; }
    return { ok: false, error: 'Email sending is not set up on this site yet.' };
  }
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ from, to, subject, text, ...(html ? { html } : {}) }) });
    if (r.ok) return { ok: true };
    // Keep the provider's reason in the server log (Netlify function logs) so the owner can fix the setup.
    const why = await r.text().catch(() => '');
    console.error(`[mail] Resend refused the email (${r.status}): ${why.slice(0, 300)}`);
    if (r.status === 403 || r.status === 401 || r.status === 422) return { ok: false, error: 'Email sending is not fully set up yet. The site owner needs to verify the sending domain.' };
    return { ok: false, error: 'The email could not be sent. Try again in a minute.' };
  } catch { return { ok: false, error: 'The email could not be sent. Try again in a minute.' }; }
}
