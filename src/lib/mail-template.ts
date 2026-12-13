// All emails the site sends. Table layout and inline styles, because email apps ignore most CSS.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const firstName = (name: string) => name.trim().split(/\s+/)[0] || 'there';
export type Mail = { subject: string; html: string; text: string };
type Ctx = { name: string; siteName: string; siteUrl: string };

type Frame = { preview: string; icon: string; heading: string; intro: string; body: string; note: string; foot: string };
const FONT = "'Segoe UI',Roboto,Arial,sans-serif";

function frame(c: Ctx, o: Frame) {
  const site = esc(c.siteName), url = esc(c.siteUrl);
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#EEF0FB">
<div style="display:none;max-height:0;overflow:hidden;color:#EEF0FB">${esc(o.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF0FB"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:500px;background:#FFFFFF;border-radius:20px;overflow:hidden;box-shadow:0 8px 30px rgba(60,40,160,.14)">
<tr><td bgcolor="#5B3DF0" style="background:#5B3DF0;background-image:linear-gradient(120deg,#6D4AFF,#4F7CFF);padding:24px 28px;font:800 20px ${FONT};color:#FFFFFF">${site}<span style="display:block;margin-top:2px;font:400 13px ${FONT};color:#E4DEFF">Free tools that just work</span></td></tr>
<tr><td align="center" style="padding:30px 28px 0;font:400 15px/1.6 ${FONT};color:#1B2040">
<div style="width:60px;height:60px;border-radius:30px;background:#F0ECFF;font-size:28px;line-height:60px;margin:0 auto 14px">${o.icon}</div>
<p style="margin:0 0 8px;font-size:21px;line-height:1.35;font-weight:800">${esc(o.heading)}</p>
<p style="margin:0 0 22px;color:#4B5275">${esc(o.intro)}</p></td></tr>
${o.body}
<tr><td style="padding:22px 28px 4px;font:400 14px/1.6 ${FONT};color:#4B5275">${o.note}</td></tr>
<tr><td align="center" style="padding:24px 28px 28px;font:400 12.5px/1.7 ${FONT};color:#7A80A0">
<div style="border-top:1px solid #E7E8F5;padding-top:18px">${esc(o.foot)}<br><a href="${url}" style="color:#5B3DF0;text-decoration:none;font-weight:700">${esc(c.siteUrl.replace(/^https?:\/\//, ''))}</a></div></td></tr>
</table></td></tr></table></body></html>`;
}
const warn = (t: string) => `<p style="margin:0;padding:12px 14px;background:#FFF6E5;border-radius:12px;color:#8A5A00">${t}</p>`;
/** A button that also works in Outlook: the colour sits on the table cell. */
const button = (label: string, href: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto"><tr><td align="center" bgcolor="#5B3DF0" style="border-radius:999px;background:#5B3DF0"><a href="${esc(href)}" style="display:inline-block;padding:13px 30px;font:700 15px ${FONT};color:#FFFFFF;text-decoration:none">${esc(label)}</a></td></tr></table>`;
const row = (inner: string) => `<tr><td align="center" style="padding:0 28px">${inner}</td></tr>`;
// Old: one box per digit. Copying those picked up spaces and line breaks between the digits.
// Email apps do not run scripts, so the button opens a page on the site that copies the code. The code
// travels after "#", which the browser never sends to any server.
const codeBlock = (code: string, siteUrl: string) => row(`<div style="background:#F5F3FF;border:2px dashed #B9A8FF;border-radius:16px;padding:18px 10px;margin:0 0 16px">
<div style="font:700 11px ${FONT};letter-spacing:2px;color:#7A6BC4;text-transform:uppercase">Your code</div>
<div style="font:800 36px 'Courier New',monospace;letter-spacing:8px;padding-left:8px;color:#2B1B8F;-webkit-user-select:all;user-select:all">${esc(code)}</div></div>
${button('Copy code', `${siteUrl}/code/#${code}`)}`);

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
    body: codeBlock(code, siteUrl), icon: '&#128274;',
    note: `<p style="margin:0 0 10px">This code works for <b>15 minutes</b> and can be used once.</p>${warn(`Never share this code with anyone. ${site} will never ask you for it by phone or chat.`)}`,
    foot: c.foot,
  });
  const text = `Hi ${first},\n\nYour ${siteName} ${c.text} is ${code}\n\nCopy it here: ${siteUrl}/code/#${code}\n\nIt works for 15 minutes and can be used once. Never share it with anyone.\n\n${c.foot}\n${siteUrl}`;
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
    preview: n.heading, heading: n.heading, intro: n.intro, icon: '&#128737;',
    body: `<tr><td style="padding:0 28px"><p style="margin:0;padding:12px 14px;background:#EAF2FB;border-radius:12px;color:#0B3C5D;font:400 14px/1.6 ${FONT}">When: <b>${esc(stamp)}</b></p></td></tr>`,
    note: `<p style="margin:0 0 10px">Was this you? Then nothing more to do.</p>${warn(`Not you? <a href="${esc(resetUrl)}" style="color:#8A5A00;font-weight:700">Reset your password now</a> and check your email account too.`)}`,
    foot: 'You get this note whenever the password changes, to keep your account safe.',
  });
  return { subject: n.subject(siteName), html, text: `Hi ${first},\n\n${n.text}\nWhen: ${stamp}\n\nWas this not you? Reset your password now: ${resetUrl}\n${siteUrl}` };
}

/** A row in the "what you can do" list: a whole line that links somewhere. */
const feature = (icon: string, title: string, detail: string, href: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 10px"><tr><td style="border:1px solid #E7E8F5;border-radius:14px;padding:12px 14px">
<a href="${esc(href)}" style="display:block;text-decoration:none;text-align:left;font:400 13.5px/1.5 ${FONT};color:#4B5275"><span style="font-size:20px">${icon}</span>&nbsp; <b style="color:#1B2040;font-size:15px">${esc(title)}</b><br>${esc(detail)}</a></td></tr></table>`;

/** Sent once, right after a new member confirms their email. */
export function welcomeEmail(name: string, siteName: string, siteUrl: string): Mail {
  const first = firstName(name), account = `${siteUrl}/account/`;
  const items = [
    ['&#128279;', 'Your link page', 'WhatsApp, social profiles and map location on one page.', account],
    ['&#128433;', 'QR posters and cards', 'Pick a design, add your details and print it.', account],
    ['&#128202;', 'Scan tracking', 'See how often your QR code is scanned.', account],
    ['&#128736;', 'Free tools', 'PDF, image, calculator and QR tools.', `${siteUrl}/search/`],
  ] as const;
  const html = frame({ name, siteName, siteUrl }, {
    preview: 'Your account is ready. Make your first link page in two minutes.', icon: '&#127881;',
    heading: `Welcome, ${first}!`, intro: `Your ${siteName} account is ready. Here is what you can do with it.`,
    body: row(items.map(([icon, title, detail, href]) => feature(icon, title, detail, href)).join('') + `<div style="padding-top:12px">${button('Create my first page', account)}</div>`),
    note: '<p style="margin:0;text-align:center">It takes about two minutes, and it is free.</p>',
    foot: 'You get this email once, because you created an account.',
  });
  const text = `Welcome, ${first}!\n\nYour ${siteName} account is ready. You can:\n- make a link page\n- design QR posters and cards\n- see how often your QR is scanned\n- use free PDF, image and QR tools\n\nCreate your first page: ${account}\n${siteUrl}`;
  return { subject: `Welcome to ${siteName}, ${first}`, html, text };
}

/** Sent when a member creates a new link page, so its address is easy to find again. */
export function pageReadyEmail(name: string, title: string, slug: string, siteName: string, siteUrl: string): Mail {
  const first = firstName(name), url = `${siteUrl}/u/${encodeURIComponent(slug)}/`, label = title.replace(/[\r\n]+/g, ' ').trim() || slug;
  const html = frame({ name, siteName, siteUrl }, {
    preview: `${label} is live. Share the address or print its QR code.`, icon: '&#9989;',
    heading: 'Your page is live', intro: `Hi ${first}, "${label}" is ready to share.`,
    body: row(`<div style="background:#F5F3FF;border-radius:14px;padding:14px;margin:0 0 16px;font:700 14px/1.6 ${FONT};word-break:break-all"><a href="${esc(url)}" style="color:#2B1B8F;text-decoration:none">${esc(url)}</a></div>${button('Open my page', url)}`),
    note: `<p style="margin:0;text-align:center">Want it on your counter or visiting card? <a href="${esc(siteUrl)}/account/" style="color:#5B3DF0;font-weight:700">Design its QR poster</a>.</p>`,
    foot: 'You get this email when you create a new link page.',
  });
  return { subject: `Your page "${label}" is live`, html, text: `Hi ${first},\n\n"${label}" is live: ${url}\n\nDesign its QR poster: ${siteUrl}/account/` };
}
