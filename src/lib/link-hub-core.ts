// Link hub: one public page that lists a person's contact and social links.
// The address of each link is built here from a short value, so no one can store a script link.
import { cleanLayout, defaultLayout, type Layout } from './page-blocks';
export const KINDS: Record<string, { label: string; placeholder: string; icon: string }> = {
  whatsapp: { label: 'WhatsApp', placeholder: '919876543210', icon: 'bell' }, phone: { label: 'Call', placeholder: '+91 98765 43210', icon: 'phone' },
  email: { label: 'Email', placeholder: 'name@example.com', icon: 'mail' }, instagram: { label: 'Instagram', placeholder: 'username', icon: 'image' },
  snapchat: { label: 'Snapchat', placeholder: 'username', icon: 'eye' }, facebook: { label: 'Facebook', placeholder: 'username or page', icon: 'users' },
  linkedin: { label: 'LinkedIn', placeholder: 'username', icon: 'users' }, youtube: { label: 'YouTube', placeholder: 'channel handle', icon: 'megaphone' },
  telegram: { label: 'Telegram', placeholder: 'username', icon: 'share' }, x: { label: 'X (Twitter)', placeholder: 'username', icon: 'text' },
  github: { label: 'GitHub', placeholder: 'username', icon: 'file' }, website: { label: 'Website', placeholder: 'example.com', icon: 'link' },
  maps: { label: 'Location', placeholder: 'Shop address or place name', icon: 'home' },
  tiktok: { label: 'TikTok', placeholder: 'username', icon: 'megaphone' }, pinterest: { label: 'Pinterest', placeholder: 'username', icon: 'image' },
  threads: { label: 'Threads', placeholder: 'username', icon: 'text' },
};
export const MAX_LINKS = 30;
export const THEMES = ['blue', 'violet', 'teal', 'sunset'] as const;
export const RESERVED = new Set(['account', 'q', 'admin', 'api', 'u', 'new', 'edit', 'login', 'blog', 'about', 'contact', 'search', 'support', 'help', 'www', 'quicktoolbox', 'qr-code', 'image', 'pdf', 'finance', 'text', 'student']);
export type Link = { id: string; kind: string; value: string; label?: string };
export type Design = { template: string; headline: string; sub: string; shop: string; bg: string; accent: string; text: string; style: 'square' | 'dots'; layout: string; font: string; cta: string };
export const LAYOUTS: Record<string, { label: string; note: string }> = {
  classic: { label: 'Classic', note: 'Photo on top, QR below' }, bold: { label: 'Full photo', note: 'Photo fills the page' }, minimal: { label: 'Clean', note: 'Round badge, lots of space' },
  frame: { label: 'Frame', note: 'Coloured border and button' }, split: { label: 'Side QR', note: 'Left text, QR on the right' },
};
export const FONTS: Record<string, string> = { sans: 'Modern', serif: 'Classic', rounded: 'Friendly', mono: 'Techy' };
export const TEMPLATES: Record<string, { label: string; w: number; h: number; mm: string }> = {
  sticker: { label: 'Sticker', w: 50, h: 50, mm: '5 x 5 cm' }, card: { label: 'Visiting card', w: 90, h: 55, mm: '9 x 5.5 cm' },
  tent: { label: 'Table stand', w: 100, h: 150, mm: '10 x 15 cm' }, a5: { label: 'A5 flyer', w: 148, h: 210, mm: 'A5' },
  a4: { label: 'A4 poster', w: 210, h: 297, mm: 'A4' }, banner: { label: 'Wide banner', w: 600, h: 200, mm: '60 x 20 cm' },
};
export const DEFAULT_DESIGN: Design = { template: 'tent', headline: 'Scan to contact us', sub: 'Chat on WhatsApp, call or follow us', shop: '', bg: '#0B3C5D', accent: '#F4B942', text: '#FFFFFF', style: 'square', layout: 'classic', font: 'sans', cta: 'Scan with your phone camera' };
const hex = (v: unknown, d: string) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d);
export function cleanDesign(i: unknown): Design {
  const o = (i && typeof i === 'object' ? i : {}) as Record<string, unknown>, d = DEFAULT_DESIGN, t = (v: unknown, max: number, f: string) => (typeof v === 'string' ? v.trim().slice(0, max) : f);
  return { template: typeof o.template === 'string' && TEMPLATES[o.template] ? o.template : d.template, headline: t(o.headline, 60, d.headline), sub: t(o.sub, 90, d.sub), shop: t(o.shop, 50, d.shop),
    bg: hex(o.bg, d.bg), accent: hex(o.accent, d.accent), text: hex(o.text, d.text), style: o.style === 'dots' ? 'dots' : 'square',
    layout: typeof o.layout === 'string' && LAYOUTS[o.layout] ? o.layout : d.layout, font: typeof o.font === 'string' && FONTS[o.font] ? o.font : d.font, cta: t(o.cta, 40, d.cta) };
}
export type Profile = { slug: string; name: string; title: string; bio: string; theme: string; links: Link[]; views: number; qr_mode: string; design: Design; layout: Layout };

const handle = (v: string, host: RegExp) => v.trim().replace(/^@/, '').replace(new RegExp(`^https?://(www\\.)?${host.source}/`, 'i'), '').replace(/\/+$/, '');
const HANDLE = /^[\w.\-/]{1,80}$/;
/** Returns the safe address for a link, or null if the value is not valid. */
export function linkHref(kind: string, raw: string): string | null {
  const v = raw.trim();
  if (!v || v.length > 200) return null;
  const digits = v.replace(/[^\d]/g, '');
  switch (kind) {
    case 'whatsapp': return digits.length >= 7 && digits.length <= 15 ? `https://wa.me/${digits}` : null;
    case 'phone': return digits.length >= 7 && digits.length <= 15 ? `tel:${v.replace(/[^\d+]/g, '')}` : null;
    case 'email': return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? `mailto:${v}` : null;
    case 'instagram': { const h = handle(v, /instagram\.com/); return HANDLE.test(h) ? `https://instagram.com/${h}` : null; }
    case 'snapchat': { const h = handle(v, /snapchat\.com\/add/); return HANDLE.test(h) ? `https://www.snapchat.com/add/${h}` : null; }
    case 'facebook': { const h = handle(v, /facebook\.com/); return HANDLE.test(h) ? `https://facebook.com/${h}` : null; }
    case 'linkedin': { const h = handle(v, /linkedin\.com\/in/); return HANDLE.test(h) ? `https://linkedin.com/in/${h}` : null; }
    case 'youtube': { const h = handle(v, /youtube\.com/).replace(/^@/, ''); return HANDLE.test(h) ? `https://youtube.com/@${h}` : null; }
    case 'telegram': { const h = handle(v, /t\.me/); return HANDLE.test(h) ? `https://t.me/${h}` : null; }
    case 'x': { const h = handle(v, /(x|twitter)\.com/); return HANDLE.test(h) ? `https://x.com/${h}` : null; }
    case 'tiktok': { const h = handle(v, /tiktok\.com/); return HANDLE.test(h) ? `https://www.tiktok.com/@${h}` : null; }
    case 'pinterest': { const h = handle(v, /pinterest\.com/); return HANDLE.test(h) ? `https://pinterest.com/${h}` : null; }
    case 'threads': { const h = handle(v, /threads\.net/).replace(/^@/, ''); return HANDLE.test(h) ? `https://www.threads.net/@${h}` : null; }
    case 'github': { const h = handle(v, /github\.com/); return HANDLE.test(h) ? `https://github.com/${h}` : null; }
    case 'website': {
      try { const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.toString() : null; } catch { return null; }
    }
    case 'maps': return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v)}`;
    default: return null;
  }
}

export type Input = { qr_mode?: string; design?: unknown; layout?: unknown; slug?: string; name?: string; title?: string; bio?: string; theme?: string; links?: { id?: string; kind?: string; value?: string; label?: string }[] };
/** Cleans form input into a profile, or returns an error message. */
export function cleanProfile(i: Input): { value: Omit<Profile, 'views'> } | { error: string } {
  const slug = String(i.slug ?? '').trim().toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/.test(slug)) return { error: 'The page name needs 3 to 30 letters, numbers or hyphens.' };
  if (RESERVED.has(slug)) return { error: 'That page name is reserved. Choose another.' };
  const name = String(i.name ?? '').trim().slice(0, 60);
  if (!name) return { error: 'Enter your name.' };
  const links: Link[] = [];
  for (const [n, l] of (i.links ?? []).slice(0, MAX_LINKS).entries()) {
    const kind = String(l.kind ?? ''), value = String(l.value ?? '').trim();
    if (!value) continue;
    if (!KINDS[kind]) return { error: 'Unknown link type.' };
    if (!linkHref(kind, value)) return { error: `Check the ${KINDS[kind].label} value.` };
    // Keep a link's id when it is sent back, so its tap count stays with it.
    let id = typeof l.id === 'string' && /^l\d{1,2}$/.test(l.id) && !links.some((x) => x.id === l.id) ? l.id : `l${n}`;
    for (let k = 20; links.some((x) => x.id === id); k++) id = `l${k}`;
    links.push({ id, kind, value, label: String(l.label ?? '').trim().slice(0, 40) || undefined });
  }
  if (!links.length) return { error: 'Add at least one link.' };
  const qr_mode = links.some((l) => l.id === i.qr_mode) ? String(i.qr_mode) : 'page';
  const lay = i.layout === undefined ? { value: defaultLayout() } : cleanLayout(i.layout, links.map((l) => l.id));
  if ('error' in lay) return { error: lay.error };
  return { value: { layout: lay.value, qr_mode, design: cleanDesign(i.design), slug, name, title: String(i.title ?? '').trim().slice(0, 80), bio: String(i.bio ?? '').trim().slice(0, 240), theme: (THEMES as readonly string[]).includes(String(i.theme)) ? String(i.theme) : 'blue', links } };
}

