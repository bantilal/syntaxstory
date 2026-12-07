// Builds the text that goes inside a QR code. Pure functions, so they are easy to test.
export type QrType = 'url' | 'text' | 'whatsapp' | 'phone' | 'sms' | 'email' | 'wifi' | 'upi' | 'vcard' | 'location' | 'social';
export type Field = { key: string; label: string; placeholder?: string; type?: 'text' | 'tel' | 'email' | 'url' | 'number' | 'password' | 'area' | 'select'; options?: [string, string][]; optional?: boolean };

export const SOCIALS: [string, string, string][] = [
  ['instagram', 'Instagram', 'https://instagram.com/'], ['facebook', 'Facebook', 'https://facebook.com/'], ['snapchat', 'Snapchat', 'https://www.snapchat.com/add/'],
  ['youtube', 'YouTube', 'https://youtube.com/@'], ['telegram', 'Telegram', 'https://t.me/'], ['x', 'X (Twitter)', 'https://x.com/'],
  ['linkedin', 'LinkedIn', 'https://linkedin.com/in/'], ['github', 'GitHub', 'https://github.com/'],
];
export const QR_TYPES: Record<QrType, { label: string; fields: Field[] }> = {
  url: { label: 'Website link', fields: [{ key: 'url', label: 'Web address', placeholder: 'example.com/page', type: 'url' }] },
  text: { label: 'Plain text', fields: [{ key: 'text', label: 'Your text', placeholder: 'Any message, up to 1000 characters', type: 'area' }] },
  whatsapp: { label: 'WhatsApp chat', fields: [{ key: 'phone', label: 'WhatsApp number with country code', placeholder: '919876543210', type: 'tel' }, { key: 'message', label: 'Ready message', placeholder: 'Hi, I want to know more', type: 'area', optional: true }] },
  phone: { label: 'Phone call', fields: [{ key: 'phone', label: 'Phone number', placeholder: '+91 98765 43210', type: 'tel' }] },
  sms: { label: 'SMS', fields: [{ key: 'phone', label: 'Phone number', placeholder: '+91 98765 43210', type: 'tel' }, { key: 'message', label: 'Message', type: 'area', optional: true }] },
  email: { label: 'Email', fields: [{ key: 'to', label: 'Email address', placeholder: 'name@example.com', type: 'email' }, { key: 'subject', label: 'Subject', optional: true }, { key: 'body', label: 'Message', type: 'area', optional: true }] },
  wifi: { label: 'Wi-Fi login', fields: [{ key: 'ssid', label: 'Network name (SSID)' }, { key: 'password', label: 'Password', type: 'password', optional: true }, { key: 'security', label: 'Security', type: 'select', options: [['WPA', 'WPA / WPA2 / WPA3'], ['WEP', 'WEP'], ['nopass', 'No password']] }, { key: 'hidden', label: 'Hidden network', type: 'select', options: [['no', 'No'], ['yes', 'Yes']] }] },
  upi: { label: 'UPI payment', fields: [{ key: 'vpa', label: 'UPI ID', placeholder: 'name@bank' }, { key: 'name', label: 'Payee name' }, { key: 'amount', label: 'Amount in Rs (leave empty to let payer choose)', type: 'number', optional: true }, { key: 'note', label: 'Note', optional: true }] },
  vcard: { label: 'Contact card (vCard)', fields: [{ key: 'name', label: 'Full name' }, { key: 'phone', label: 'Phone', type: 'tel', optional: true }, { key: 'email', label: 'Email', type: 'email', optional: true }, { key: 'org', label: 'Company', optional: true }, { key: 'title', label: 'Job title', optional: true }, { key: 'url', label: 'Website', type: 'url', optional: true }, { key: 'address', label: 'Address', optional: true }] },
  location: { label: 'Map location', fields: [{ key: 'lat', label: 'Latitude', placeholder: '28.6139', type: 'number' }, { key: 'lng', label: 'Longitude', placeholder: '77.2090', type: 'number' }] },
  social: { label: 'Social profile', fields: [{ key: 'network', label: 'Network', type: 'select', options: SOCIALS.map(([k, l]) => [k, l] as [string, string]) }, { key: 'handle', label: 'Username', placeholder: 'yourname' }] },
};

const digits = (s: string) => s.replace(/[^\d]/g, '');
const phoneOk = (s: string) => { const d = digits(s); return d.length >= 7 && d.length <= 15; };
const vc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[;,]/g, (m) => '\\' + m).replace(/\r?\n/g, '\\n');
const wf = (s: string) => s.replace(/[\;,:"]/g, (m) => '\\' + m);
export const withScheme = (u: string) => { const t = u.trim(); return /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`; };

/** Returns the QR text, or an error message the person can act on. */
export function buildPayload(type: QrType, v: Record<string, string>): { text: string } | { error: string } {
  const g = (k: string) => (v[k] ?? '').trim();
  switch (type) {
    case 'url': {
      if (!g('url')) return { error: 'Type the web address.' };
      const u = withScheme(g('url'));
      try { const p = new URL(u); if (!/^https?:$/.test(p.protocol) || !p.hostname.includes('.')) throw 0; } catch { return { error: 'That does not look like a web address.' }; }
      return { text: u };
    }
    case 'text': return g('text') ? { text: g('text').slice(0, 1000) } : { error: 'Type some text.' };
    case 'whatsapp': {
      if (!phoneOk(g('phone'))) return { error: 'Enter the number with country code, for example 919876543210.' };
      return { text: `https://wa.me/${digits(g('phone'))}${g('message') ? `?text=${encodeURIComponent(g('message'))}` : ''}` };
    }
    case 'phone': return phoneOk(g('phone')) ? { text: `tel:${g('phone').replace(/[^\d+]/g, '')}` } : { error: 'Enter a valid phone number.' };
    case 'sms': return phoneOk(g('phone')) ? { text: `SMSTO:${g('phone').replace(/[^\d+]/g, '')}:${g('message')}` } : { error: 'Enter a valid phone number.' };
    case 'email': {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g('to'))) return { error: 'Enter a full email address.' };
      const q = [['subject', g('subject')], ['body', g('body')]].filter(([, x]) => x).map(([k, x]) => `${k}=${encodeURIComponent(x)}`).join('&');
      return { text: `mailto:${g('to')}${q ? `?${q}` : ''}` };
    }
    case 'wifi': {
      if (!g('ssid')) return { error: 'Enter the network name.' };
      const sec = g('security') || 'WPA';
      if (sec !== 'nopass' && !g('password')) return { error: 'Enter the Wi-Fi password, or choose No password.' };
      return { text: `WIFI:T:${sec === 'nopass' ? 'nopass' : sec};S:${wf(g('ssid'))};${sec === 'nopass' ? '' : `P:${wf(g('password'))};`}H:${g('hidden') === 'yes' ? 'true' : 'false'};;` };
    }
    case 'upi': {
      if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(g('vpa'))) return { error: 'Enter a UPI ID like name@bank.' };
      if (!g('name')) return { error: 'Enter the payee name.' };
      const amt = g('amount');
      if (amt && !(Number(amt) > 0 && Number(amt) <= 100000000)) return { error: 'Amount must be above zero.' };
      const q = [['pa', g('vpa')], ['pn', g('name')], ...(amt ? [['am', Number(amt).toFixed(2)]] : []), ['cu', 'INR'], ...(g('note') ? [['tn', g('note')]] : [])];
      return { text: 'upi://pay?' + q.map(([k, x]) => `${k}=${encodeURIComponent(x)}`).join('&') };
    }
    case 'vcard': {
      if (!g('name')) return { error: 'Enter the full name.' };
      if (g('phone') && !phoneOk(g('phone'))) return { error: 'Enter a valid phone number.' };
      const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${vc(g('name'))}`, `N:${vc(g('name'))};;;;`];
      if (g('org')) lines.push(`ORG:${vc(g('org'))}`);
      if (g('title')) lines.push(`TITLE:${vc(g('title'))}`);
      if (g('phone')) lines.push(`TEL;TYPE=CELL:${g('phone').replace(/[^\d+]/g, '')}`);
      if (g('email')) lines.push(`EMAIL:${vc(g('email'))}`);
      if (g('url')) lines.push(`URL:${withScheme(g('url'))}`);
      if (g('address')) lines.push(`ADR:;;${vc(g('address'))};;;;`);
      lines.push('END:VCARD');
      return { text: lines.join('\n') };
    }
    case 'location': {
      const lat = Number(g('lat')), lng = Number(g('lng'));
      if (!g('lat') || !g('lng') || !(Math.abs(lat) <= 90) || !(Math.abs(lng) <= 180)) return { error: 'Latitude is -90 to 90 and longitude is -180 to 180.' };
      return { text: `geo:${lat},${lng}` };
    }
    case 'social': {
      const s = SOCIALS.find(([k]) => k === g('network')) ?? SOCIALS[0];
      const h = g('handle').replace(/^@/, '').replace(/^https?:\/\/[^/]+\//i, '');
      if (!/^[\w.\-/]{1,60}$/.test(h)) return { error: 'Enter the username only, for example yourname.' };
      return { text: s[2] + h };
    }
  }
}
