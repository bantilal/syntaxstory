// Sends one email. The provider and its keys are set in Admin, Settings, Email (stored in the
// database, secrets encrypted). If nothing is saved there, RESEND_API_KEY and MAIL_FROM from the
// environment are used. In local development with neither, the message is printed in the terminal.
import { getConfig } from './config-store';

type Result = { ok: true } | { ok: false; error: string };
export type MailSetup =
  | { provider: 'resend'; from: string; replyTo: string; apiKey: string; source: 'admin' | 'env' }
  | { provider: 'smtp'; from: string; replyTo: string; host: string; port: number; secure: boolean; user: string; pass: string; source: 'admin' }
  | { provider: 'none'; source: 'none'; reason: string };

const fromLine = (name: string, email: string) => (name ? `${name.replace(/[<>"\r\n]/g, '')} <${email}>` : email);

export async function mailSetup(): Promise<MailSetup> {
  const c = await getConfig(), v = (k: string) => c[k]?.value?.trim() ?? '';
  const provider = v('mail_provider');
  const from = v('mail_from_email') ? fromLine(v('mail_from_name'), v('mail_from_email')) : '';
  if (provider === 'resend') {
    if (!v('resend_api_key') || !from) return { provider: 'none', source: 'none', reason: c.resend_api_key?.unreadable ? 'The saved Resend key cannot be read. Enter it again in Admin, Settings, Email.' : 'Add the Resend API key and sender email in Admin, Settings, Email.' };
    return { provider: 'resend', from, replyTo: v('mail_reply_to'), apiKey: v('resend_api_key'), source: 'admin' };
  }
  if (provider === 'smtp') {
    if (!v('smtp_host') || !from) return { provider: 'none', source: 'none', reason: c.smtp_pass?.unreadable ? 'The saved SMTP password cannot be read. Enter it again in Admin, Settings, Email.' : 'Add the SMTP server and sender email in Admin, Settings, Email.' };
    const port = Number(v('smtp_port')) || 587;
    return { provider: 'smtp', from, replyTo: v('mail_reply_to'), host: v('smtp_host'), port, secure: v('smtp_secure') ? v('smtp_secure') === '1' : port === 465, user: v('smtp_user'), pass: v('smtp_pass'), source: 'admin' };
  }
  const key = process.env.RESEND_API_KEY, envFrom = process.env.MAIL_FROM;
  if (key && envFrom) return { provider: 'resend', from: envFrom, replyTo: '', apiKey: key, source: 'env' };
  return { provider: 'none', source: 'none', reason: 'Email sending is not set up on this site yet.' };
}

export async function sendMail(to: string, subject: string, text: string, html?: string): Promise<Result> {
  const m = await mailSetup().catch(() => ({ provider: 'none', source: 'none', reason: 'Email settings could not be read.' }) as MailSetup);
  if (m.provider === 'none') {
    if (process.env.NODE_ENV !== 'production') { console.log(`\n[mail to ${to}] ${subject}\n${text}\n`); return { ok: true }; }
    return { ok: false, error: m.reason };
  }
  return m.provider === 'smtp' ? viaSmtp(m, to, subject, text, html) : viaResend(m, to, subject, text, html);
}

async function viaResend(m: Extract<MailSetup, { provider: 'resend' }>, to: string, subject: string, text: string, html?: string): Promise<Result> {
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${m.apiKey}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: m.from, to, subject, text, ...(html ? { html } : {}), ...(m.replyTo ? { reply_to: m.replyTo } : {}) }) });
    if (r.ok) return { ok: true };
    // Keep the provider's reason in the server log (Netlify function logs) so the owner can fix the setup.
    const why = await r.text().catch(() => '');
    console.error(`[mail] Resend refused the email (${r.status}): ${why.slice(0, 300)}`);
    if (r.status === 403 || r.status === 401 || r.status === 422) return { ok: false, error: 'Email sending is not fully set up yet. The site owner needs to verify the sending domain.' };
    return { ok: false, error: 'The email could not be sent. Try again in a minute.' };
  } catch { return { ok: false, error: 'The email could not be sent. Try again in a minute.' }; }
}

async function viaSmtp(m: Extract<MailSetup, { provider: 'smtp' }>, to: string, subject: string, text: string, html?: string): Promise<Result> {
  try {
    const { createTransport } = await import('nodemailer');
    const t = createTransport({ host: m.host, port: m.port, secure: m.secure, auth: m.user ? { user: m.user, pass: m.pass } : undefined, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000 });
    await t.sendMail({ from: m.from, to, subject, text, ...(html ? { html } : {}), ...(m.replyTo ? { replyTo: m.replyTo } : {}) });
    return { ok: true };
  } catch (e) {
    console.error(`[mail] SMTP refused the email: ${String((e as Error)?.message || e).slice(0, 300)}`);
    return { ok: false, error: 'The email could not be sent. Try again in a minute.' };
  }
}

/** Admin test: sends a short email and returns the provider's own reason on failure. */
export async function testMail(to: string): Promise<Result> {
  const m = await mailSetup();
  if (m.provider === 'none') return { ok: false, error: m.reason };
  const subject = 'Test email from your site', text = `This is a test. Email is working.\nProvider: ${m.provider} (${m.source === 'admin' ? 'Admin settings' : 'environment'})`;
  if (m.provider === 'resend') {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${m.apiKey}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: m.from, to, subject, text }) }).catch(() => null);
    if (!r) return { ok: false, error: 'Could not reach Resend.' };
    if (r.ok) return { ok: true };
    const j = await r.json().catch(() => ({} as { message?: string }));
    return { ok: false, error: `Resend said (${r.status}): ${j.message || 'unknown error'}` };
  }
  try {
    const { createTransport } = await import('nodemailer');
    const t = createTransport({ host: m.host, port: m.port, secure: m.secure, auth: m.user ? { user: m.user, pass: m.pass } : undefined, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000 });
    await t.sendMail({ from: m.from, to, subject, text });
    return { ok: true };
  } catch (e) { return { ok: false, error: `SMTP said: ${String((e as Error)?.message || e).slice(0, 200)}` }; }
}
