// Link hub: one public page that lists a person's contact and social links.
// The address of each link is built here from a short value, so no one can store a script link.
import { cleanLayout, defaultLayout, type Layout } from './page-blocks';
import { mapHref } from './map-location';
export const KINDS: Record<string, { label: string; placeholder: string; icon: string }> = {
  whatsapp: { label: 'WhatsApp', placeholder: '919876543210', icon: 'bell' }, phone: { label: 'Call', placeholder: '+91 98765 43210', icon: 'phone' },
  email: { label: 'Email', placeholder: 'name@example.com', icon: 'mail' }, instagram: { label: 'Instagram', placeholder: 'username', icon: 'image' },
  snapchat: { label: 'Snapchat', placeholder: 'username', icon: 'eye' }, facebook: { label: 'Facebook', placeholder: 'username or page', icon: 'users' },
  linkedin: { label: 'LinkedIn', placeholder: 'username', icon: 'users' }, youtube: { label: 'YouTube', placeholder: 'channel handle', icon: 'megaphone' },
  telegram: { label: 'Telegram', placeholder: 'username', icon: 'share' }, x: { label: 'X (Twitter)', placeholder: 'username', icon: 'text' },
  github: { label: 'GitHub', placeholder: 'username', icon: 'file' }, website: { label: 'Website', placeholder: 'example.com', icon: 'link' },
  maps: { label: 'Location', placeholder: 'Map link, latitude, longitude or address', icon: 'home' },
  custom: { label: 'Custom link', placeholder: 'yourshop.com/menu', icon: 'link2' },
  tiktok: { label: 'TikTok', placeholder: 'username', icon: 'megaphone' }, pinterest: { label: 'Pinterest', placeholder: 'username', icon: 'image' },
  threads: { label: 'Threads', placeholder: 'username', icon: 'text' },
};
export const MAX_LINKS = 30;
export const THEMES = ['blue', 'violet', 'teal', 'sunset'] as const;
export const RESERVED = new Set(['account', 'q', 'admin', 'api', 'u', 'new', 'edit', 'login', 'blog', 'about', 'contact', 'search', 'support', 'help', 'www', 'quicktoolbox', 'qr-code', 'image', 'pdf', 'finance', 'text', 'student']);
export type Link = { id: string; kind: string; value: string; label?: string };
/** Where the person moved or resized one part of the design. x and y are shifts as a share of the
 *  page width and height (0.1 = 10 percent), s is the size (1 = as the template drew it). */
export type Place = { x: number; y: number; s: number };
/** Parts of a design that can be dragged and resized on the preview. */
export const PARTS = ['qr', 'headline', 'sub', 'shop', 'cta', 'badge', 'tagline', 'logo', 'contact', 'features'] as const;
export type Part = (typeof PARTS)[number];
export type Design = { template: string; headline: string; sub: string; shop: string; bg: string; accent: string; text: string; style: 'square' | 'dots'; layout: string; font: string; cta: string;
  /** Extra text for the business designs: a short line under the name, website, phone and up to 3 features split by | */
  tagline: string; website: string; phone: string; features: string;
  /** Moved or resized parts. Missing = where the template puts it. */
  pos: Partial<Record<Part, Place>>;
  /** Picture framing: x and y shift the picture inside its box (-1 to 1), z zooms in (1 to 4). */
  photo: { x: number; y: number; z: number };
  /** Use the picture as the full background, with a colour shade on top (0 to 0.9) so text stays readable. */
  photoBg: boolean; shade: number };
/** Text a design can show. Each layout lists the ones it uses, so the form shows only those boxes. */
export type TextField = 'shop' | 'tagline' | 'headline' | 'sub' | 'cta' | 'website' | 'phone' | 'features';
const BASIC: TextField[] = ['shop', 'headline', 'sub', 'cta'];
const RICH: TextField[] = ['shop', 'tagline', 'headline', 'sub', 'cta', 'website', 'phone', 'features'];
export const LAYOUTS: Record<string, { label: string; note: string; fields: TextField[] }> = {
  business: { label: 'Business card', note: 'Logo, contact row and feature band', fields: RICH },
  wave: { label: 'Wave', note: 'Colour waves, logo and contact', fields: ['shop', 'tagline', 'headline', 'sub', 'cta', 'website', 'phone'] },
  classic: { label: 'Classic', note: 'Photo on top, QR below', fields: BASIC }, bold: { label: 'Full photo', note: 'Photo fills the page', fields: BASIC },
  minimal: { label: 'Clean', note: 'Round badge, lots of space', fields: BASIC },
  frame: { label: 'Frame', note: 'Coloured border and button', fields: BASIC }, split: { label: 'Side QR', note: 'Left text, QR on the right', fields: BASIC },
};
export const FONTS: Record<string, string> = { sans: 'Modern', serif: 'Classic', rounded: 'Friendly', mono: 'Techy' };
export const TEMPLATES: Record<string, { label: string; w: number; h: number; mm: string }> = {
  sticker: { label: 'Sticker', w: 50, h: 50, mm: '5 x 5 cm' }, card: { label: 'Visiting card', w: 90, h: 55, mm: '9 x 5.5 cm' },
  tent: { label: 'Table stand', w: 100, h: 150, mm: '10 x 15 cm' }, a5: { label: 'A5 flyer', w: 148, h: 210, mm: 'A5' },
  a4: { label: 'A4 poster', w: 210, h: 297, mm: 'A4' }, banner: { label: 'Wide banner', w: 600, h: 200, mm: '60 x 20 cm' },
  a6: { label: 'A6 card', w: 105, h: 148, mm: 'A6' }, a3: { label: 'A3 poster', w: 297, h: 420, mm: 'A3' }, square: { label: 'Square sign', w: 200, h: 200, mm: '20 x 20 cm' },
  standee: { label: 'Roll-up standee', w: 800, h: 2000, mm: '80 x 200 cm' },
  // Screen sizes: w and h are pixels, see SCREEN below.
  insta: { label: 'Instagram post', w: 1080, h: 1080, mm: '1080 x 1080 px' }, story: { label: 'Status / Story', w: 1080, h: 1920, mm: '1080 x 1920 px' },
  fbpost: { label: 'Facebook / link post', w: 1200, h: 630, mm: '1200 x 630 px' },
};
/** Ready designs: a layout with colours and font. Picking one keeps the person's own text. */
export const READY: { name: string; d: Partial<Design> }[] = [
  { name: 'Blue business', d: { layout: 'business', bg: '#0B1B4D', accent: '#1D5BF0', text: '#0B1B4D', font: 'sans' } },
  { name: 'Green business', d: { layout: 'business', bg: '#0F3D2E', accent: '#16A34A', text: '#0F3D2E', font: 'sans' } },
  { name: 'Royal business', d: { layout: 'business', bg: '#2E1065', accent: '#7C3AED', text: '#2E1065', font: 'serif' } },
  { name: 'Ocean wave', d: { layout: 'wave', bg: '#0B3C5D', accent: '#38BDF8', text: '#FFFFFF', font: 'sans' } },
  { name: 'Sunset wave', d: { layout: 'wave', bg: '#7A1230', accent: '#FB923C', text: '#FFFFFF', font: 'rounded' } },
  { name: 'Night wave', d: { layout: 'wave', bg: '#101840', accent: '#A78BFA', text: '#FFFFFF', font: 'sans' } },
  { name: 'Shop classic', d: { layout: 'classic', bg: '#0B3C5D', accent: '#F4B942', text: '#FFFFFF', font: 'sans' } },
  { name: 'Cafe frame', d: { layout: 'frame', bg: '#FFF1DC', accent: '#E4572E', text: '#2B2118', font: 'serif' } },
  { name: 'Clean mint', d: { layout: 'minimal', bg: '#E5F7EF', accent: '#12805C', text: '#10281F', font: 'rounded' } },
  { name: 'Paper side', d: { layout: 'split', bg: '#FAFAF7', accent: '#111827', text: '#1F2937', font: 'mono' } },
];
/** Sizes made for phones and social apps. Their w and h are pixels, not millimetres. */
export const SCREEN = new Set(['insta', 'story', 'fbpost']);
export const DEFAULT_DESIGN: Design = { template: 'tent', headline: 'Scan to contact us', sub: 'Chat on WhatsApp, call or follow us', shop: '', bg: '#0B3C5D', accent: '#F4B942', text: '#FFFFFF', style: 'square', layout: 'classic', font: 'sans', cta: 'Scan with your phone camera',
  pos: {}, photo: { x: 0, y: 0, z: 1 }, photoBg: false, shade: 0.45, tagline: '', website: '', phone: '', features: '' };
const num = (v: unknown, min: number, max: number, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v * 1000) / 1000)) : d);
/** Keeps only known parts with sane numbers, so a saved design can never break the drawing. */
export function cleanPos(i: unknown): Design['pos'] {
  const o = (i && typeof i === 'object' ? i : {}) as Record<string, unknown>, out: Design['pos'] = {};
  for (const k of PARTS) {
    const p = o[k] as Record<string, unknown> | undefined;
    if (!p || typeof p !== 'object') continue;
    // The QR never goes below 60 percent of its size, so it always scans.
    out[k] = { x: num(p.x, -0.9, 0.9, 0), y: num(p.y, -0.9, 0.9, 0), s: num(p.s, k === 'qr' ? 0.6 : 0.3, 3, 1) };
  }
  return out;
}
const hex = (v: unknown, d: string) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d);
export function cleanDesign(i: unknown): Design {
  const o = (i && typeof i === 'object' ? i : {}) as Record<string, unknown>, d = DEFAULT_DESIGN, t = (v: unknown, max: number, f: string) => (typeof v === 'string' ? v.trim().slice(0, max) : f);
  return { template: typeof o.template === 'string' && TEMPLATES[o.template] ? o.template : d.template, headline: t(o.headline, 60, d.headline), sub: t(o.sub, 90, d.sub), shop: t(o.shop, 50, d.shop),
    bg: hex(o.bg, d.bg), accent: hex(o.accent, d.accent), text: hex(o.text, d.text), style: o.style === 'dots' ? 'dots' : 'square',
    layout: typeof o.layout === 'string' && LAYOUTS[o.layout] ? o.layout : d.layout, font: typeof o.font === 'string' && FONTS[o.font] ? o.font : d.font, cta: t(o.cta, 40, d.cta),
    pos: cleanPos(o.pos), photo: (() => { const p = (o.photo && typeof o.photo === 'object' ? o.photo : {}) as Record<string, unknown>; return { x: num(p.x, -1, 1, 0), y: num(p.y, -1, 1, 0), z: num(p.z, 1, 4, 1) }; })(),
    photoBg: o.photoBg === true, shade: num(o.shade, 0, 0.9, d.shade),
    tagline: t(o.tagline, 50, ''), website: t(o.website, 60, ''), phone: t(o.phone, 30, ''), features: t(o.features, 120, '') };
}
export type Profile = { slug: string; name: string; title: string; bio: string; theme: string; links: Link[]; views: number; qr_mode: string; design: Design; layout: Layout };

const handle = (v: string, host: RegExp) => v.trim().replace(/^@/, '').replace(new RegExp(`^https?://(www\\.)?${host.source}/`, 'i'), '').replace(/\/+$/, '');
const HANDLE = /^[\w.\-/]{1,80}$/;
/** Map links are long, so they get more room than the other values. */
export const maxValue = (kind: string) => (kind === 'maps' ? 600 : 200);
/** Returns the safe address for a link, or null if the value is not valid. */
export function linkHref(kind: string, raw: string): string | null {
  const v = raw.trim();
  if (!v || v.length > maxValue(kind)) return null;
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
    case 'custom': case 'website': {
      try { const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.toString() : null; } catch { return null; }
    }
    // Old: every value was searched as text, so a pasted map link or coordinates did not open the exact spot.
    case 'maps': return mapHref(v);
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
    const label = String(l.label ?? '').trim().slice(0, 40) || undefined;
    if (kind === 'custom' && !label) return { error: 'Type a name for your custom link.' };
    // Keep a link's id when it is sent back, so its tap count stays with it.
    let id = typeof l.id === 'string' && /^l\d{1,2}$/.test(l.id) && !links.some((x) => x.id === l.id) ? l.id : `l${n}`;
    for (let k = 20; links.some((x) => x.id === id); k++) id = `l${k}`;
    links.push({ id, kind, value, label });
  }
  if (!links.length) return { error: 'Add at least one link.' };
  const qr_mode = links.some((l) => l.id === i.qr_mode) ? String(i.qr_mode) : 'page';
  const lay = i.layout === undefined ? { value: defaultLayout() } : cleanLayout(i.layout, links.map((l) => l.id));
  if ('error' in lay) return { error: lay.error };
  return { value: { layout: lay.value, qr_mode, design: cleanDesign(i.design), slug, name, title: String(i.title ?? '').trim().slice(0, 80), bio: String(i.bio ?? '').trim().slice(0, 240), theme: (THEMES as readonly string[]).includes(String(i.theme)) ? String(i.theme) : 'blue', links } };
}

