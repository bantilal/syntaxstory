// Rules that keep sign-ups to real, single email addresses. Pure functions, so they are easy to test.
const DISPOSABLE = new Set(['mailinator.com', 'guerrillamail.com', 'guerrillamail.net', '10minutemail.com', 'tempmail.com', 'temp-mail.org', 'yopmail.com', 'trashmail.com', 'getnada.com', 'sharklasers.com', 'dispostable.com', 'maildrop.cc', 'throwawaymail.com', 'fakeinbox.com', 'mintemail.com', 'mohmal.com', 'emailondeck.com', 'tempail.com', 'burnermail.io', 'moakt.com', 'spamgourmet.com', 'tempinbox.com', 'mailnesia.com', 'discard.email', 'fakemail.net', '1secmail.com', 'tmpmail.org', 'tmpmail.net', 'mail.tm', 'inboxkitten.com', 'emailfake.com', 'crazymailing.com', 'tempr.email']);

export const emailSyntaxOk = (e: string) => /^[a-z0-9._%+\-]{1,64}@[a-z0-9\-]+(\.[a-z0-9\-]+)+$/i.test(e) && e.length <= 120 && !e.includes('..');
export const domainOf = (e: string) => e.slice(e.lastIndexOf('@') + 1).toLowerCase();
export const isDisposable = (e: string) => { const d = domainOf(e); return DISPOSABLE.has(d) || [...DISPOSABLE].some((x) => d.endsWith('.' + x)); };
/** One key per real mailbox: lower case, no +tag, and no dots for Gmail. a.b+x@gmail.com and ab@gmail.com match. */
export function emailKey(e: string) {
  const [local, domain0] = e.trim().toLowerCase().split('@');
  const domain = domain0 === 'googlemail.com' ? 'gmail.com' : domain0;
  let l = local.split('+')[0];
  if (domain === 'gmail.com') l = l.replace(/\./g, '');
  return `${l}@${domain}`;
}
