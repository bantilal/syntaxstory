// All emails the site sends. Table layout and inline styles, because email apps ignore most CSS.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const firstName = (name: string) => name.trim().split(/\s+/)[0] || 'there';
export type Mail = { subject: string; html: string; text: string };
type Ctx = { name: string; siteName: string; siteUrl: string };

function frame(c: Ctx, o: { preview: string; heading: string; intro: string; body: string; note: string; foot: string }) {
  const site = esc(c.siteName), url = esc(c.siteUrl);
  return `<!doctype html><html><body style="margin:0;padding:0;background:#E8F0FA">
<div style="display:none;max-height:0;overflow:hidden;color:#E8F0FA">${esc(o.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#E8F0FA;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#FFFFFF;border-radius:18px;overflow:hidden;box-shadow:0 6px 24px rgba(11,60,93,.12)">
<tr><td style="background:#0B3C5D;padding:22px 28px;font:700 20px 'Segoe UI',Arial,sans-serif;color:#FFFFFF">${site}<span style="display:block;margin-top:4px;font:400 13px 'Segoe UI',Arial,sans-serif;color:#9CC7E6">Free tools that just work</span></td></tr>
<tr><td style="padding:28px 28px 8px;font:400 15px/1.6 'Segoe UI',Arial,sans-serif;color:#1B2A41">
<p style="margin:0 0 6px;font-size:18px;font-weight:700">${esc(o.heading)}</p>
<p style="margin:0 0 20px;color:#44587A">${esc(o.intro)}</p></td></tr>
${o.body}
<tr><td style="padding:20px 28px 4px;font:400 14px/1.6 'Segoe UI',Arial,sans-serif;color:#44587A">${o.note}</td></tr>
<tr><td style="padding:20px 28px 28px;font:400 12.5px/1.6 'Segoe UI',Arial,sans-serif;color:#6B7C95;border-top:1px solid #E3ECF6">
${esc(o.foot)}<br><a href="${url}" style="color:#0B6E8A;text-decoration:none">${esc(c.siteUrl.replace(/^https?:\/\//, ''))}</a></td></tr>
</table></td></tr></table></body></html>`;
}
const warn = (t: string) => `<p style="margin:0;padding:12px 14px;background:#FFF6E5;border-radius:10px;color:#8A5A00">${t}</p>`;
const digitsRow = (code: string) => `<tr><td align="center" style="padding:0 28px"><table role="presentation" cellpadding="0" cellspacing="0"><tr>${code.split('').map((d) => `<td style="width:44px;height:56px;background:#EAF2FB;border-radius:10px;border:1px solid #C9DAEE;text-align:center;font:700 28px/56px 'Segoe UI',Arial,sans-serif;color:#0B3C5D">${d}</td><td style="width:8px"></td>`).join('')}</tr></table></td></tr>`;

export type CodePurpose = 'signup' | 'reset' | 'admin-reset' | 'recovery';
const COPY: Record<CodePurpose, { subject: (c: string, s: string) => string; heading: (n: string) => string; intro: string; text: string; foot: string }> = {
  signup: { subject: (c, s) => `${c} is your ${s} code`, heading: (n) => `Hi ${n}, confirm your email`, intro: 'Enter this 6 digit code on the sign-up page to finish creating your account.', text: 'verification code', foot: 'Did not sign up? You can safely ignore this email, and no account will be made.' },
  reset: { subject: (c, s) => `${c} is your ${s} password reset code`, heading: (n) => `Hi ${n}, reset your password`, intro: 'Enter this 6 digit code on the page, then choose a new password.', text: 'password reset code', foot: 'Did not ask for this? Ignore this email. Your password stays the same.' },
  'admin-reset': { subject: (c, s) => `${c} is your ${s} admin reset code`, heading: (n) => `Hi ${n}, reset your admin password`, intro: 'Someone asked to reset the admin password. Enter this 6 digit code on the admin page, then choose a new password.', text: 'admin password reset code', foot: 'Did not ask for this? Ignore this email and your password stays the same. Consider changing your password if you see this often.' },
  recovery: { subject: (c, s) => `${c} confirms your ${s} recovery email`, heading: (n) => `Hi ${n}, confirm this recovery email`, intro: 'Enter this 6 digit code in the admin Security page. After that, password reset codes will come to this address.', text: 'recovery email code', foot: 'Did not ask for this? Ignore this email and nothing will change.' },
};

/** A 6 digit code email: sign-up check, password reset (site members or admin), or recovery email check. */
export function otpEmail(purpose: CodePurpose, code: string, name: string, siteName: string, siteUrl: string): Mail {
  const c = COPY[purpose], ctx = { name, siteName, siteUrl }, first = firstName(name), site = esc(siteName);
  const html = frame(ctx, {
    preview: `Your ${siteName} code is ${code}. It works for 15 minutes.`, heading: c.heading(first), intro: c.intro,
    body: digitsRow(code),
    note: `<p style="margin:0 0 10px">This code works for <b>15 minutes</b> and can be used once.</p>${warn(`Never share this code with anyone. ${site} will never ask you for it by phone or chat.`)}`,
    foot: c.foot,
  });
  const text = `Hi ${first},\n\nYour ${siteName} ${c.text} is ${code}\n\nIt works for 15 minutes and can be used once. Never share it with anyone.\n\n${c.foot}\n${siteUrl}`;
  return { subject: c.subject(code, siteName), html, text };
}
/** Kept for the sign-up flow. */
export const codeEmail = (code: string, name: string, siteName: string, siteUrl: string) => otpEmail('signup', code, name, siteName, siteUrl);

export type NoticeKind = 'password-changed' | 'password-reset' | 'recovery-set';
const NOTICE: Record<NoticeKind, { subject: (s: string) => string; heading: string; intro: string; text: string }> = {
  'password-changed': { subject: (s) => `Your ${s} password was changed`, heading: 'Your password was changed', intro: 'This is a quick note that the password on your account was just changed.', text: 'Your password was changed.' },
  'password-reset': { subject: (s) => `Your ${s} password was reset`, heading: 'Your password was reset', intro: 'You used a reset code to choose a new password. You were signed out everywhere else.', text: 'Your password was reset and other sessions were signed out.' },
  'recovery-set': { subject: (s) => `Your ${s} recovery email was set`, heading: 'Recovery email confirmed', intro: 'This address will now receive password reset codes for the admin account.', text: 'This address now receives password reset codes.' },
};
/** Safety note after a password or recovery change. `when` is shown so the owner can spot a change they did not make. */
export function noticeEmail(kind: NoticeKind, name: string, siteName: string, siteUrl: string, resetUrl: string, when = new Date()): Mail {
  const n = NOTICE[kind], first = firstName(name), stamp = when.toUTCString().replace(' GMT', ' UTC');
  const html = frame({ name, siteName, siteUrl }, {
    preview: n.heading, heading: n.heading, intro: n.intro,
    body: `<tr><td style="padding:0 28px"><p style="margin:0;padding:12px 14px;background:#EAF2FB;border-radius:10px;color:#0B3C5D;font:400 14px/1.6 'Segoe UI',Arial,sans-serif">When: <b>${esc(stamp)}</b></p></td></tr>`,
    note: `<p style="margin:0 0 10px">Was this you? Then nothing more to do.</p>${warn(`Not you? <a href="${esc(resetUrl)}" style="color:#8A5A00;font-weight:700">Reset your password now</a> and check your email account too.`)}`,
    foot: 'You get this note whenever the password changes, to keep your account safe.',
  });
  return { subject: n.subject(siteName), html, text: `Hi ${first},\n\n${n.text}\nWhen: ${stamp}\n\nWas this not you? Reset your password now: ${resetUrl}\n${siteUrl}` };
}
