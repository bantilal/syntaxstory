// The layout of a member's public page: a list of blocks (heading, text, picture, links, columns...)
// plus a style. Pure code with no database, so the editor in the browser and the server share it.
import { linkHref } from './link-hub-core';

export type Align = 'left' | 'center' | 'right';
export type Pad = 's' | 'm' | 'l';
export type Style = { bg: string; text: string; accent: string; card: string; font: 'sans' | 'serif' | 'rounded' | 'mono'; radius: 'sharp' | 'soft' | 'round'; button: 'solid' | 'outline' | 'soft' };
type Common = { id: string; bg?: string; pad?: Pad };
export type Block = Common & (
  | { type: 'profile'; avatar: string; align: Align }
  | { type: 'heading'; text: string; size: 's' | 'm' | 'l'; align: Align }
  | { type: 'text'; text: string; align: Align }
  | { type: 'image'; src: string; alt: string; shape: 'wide' | 'square' | 'round' }
  | { type: 'links'; style: 'list' | 'buttons' | 'icons' }
  | { type: 'link'; ref: string }
  | { type: 'button'; label: string; url: string }
  | { type: 'actions' }
  | { type: 'qr' }
  | { type: 'divider' }
  | { type: 'space'; size: Pad }
  | { type: 'columns'; cols: 2 | 3; items: Block[][] }
);
export type BlockType = Block['type'];
export type Layout = { style: Style; blocks: Block[] };

export const BLOCK_LABELS: Record<BlockType, string> = {
  profile: 'Name and photo', heading: 'Heading', text: 'Text', image: 'Picture', links: 'All my links', link: 'One link', button: 'Button', actions: 'Share and save contact',
  qr: 'QR code of this page', divider: 'Line', space: 'Space', columns: 'Columns',
};
export const LIMITS = { blocks: 30, perColumn: 8, images: 8, imageChars: 260_000, totalChars: 1_000_000 };
// Empty colours mean "use the site's own look", so a new page matches the project design.
export const DEFAULT_STYLE: Style = { bg: '', text: '', accent: '', card: '', font: 'sans', radius: 'soft', button: 'solid' };
export const PRESETS: [string, Partial<Style>][] = [
  ['Site look', { bg: '', text: '', accent: '', card: '' }],
  ['Night', { bg: '#0F172A', text: '#F1F5F9', accent: '#38BDF8', card: '#1E293B' }],
  ['Sunrise', { bg: '#FFF1DC', text: '#2B2118', accent: '#E4572E', card: '#FFFFFF' }],
  ['Forest', { bg: '#E8F5EC', text: '#14352A', accent: '#15803D', card: '#FFFFFF' }],
  ['Berry', { bg: '#F8ECF7', text: '#3B1241', accent: '#A21CAF', card: '#FFFFFF' }],
  ['Ocean', { bg: '#0B3C5D', text: '#FFFFFF', accent: '#F4B942', card: '#12547F' }],
];
export const FONT_STACKS: Record<Style['font'], string> = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', serif: 'Georgia, "Times New Roman", serif',
  rounded: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif', mono: 'ui-monospace, "Cascadia Code", Consolas, monospace',
};

export const newId = () => 'b' + Math.random().toString(36).slice(2, 8);
export function makeBlock(type: BlockType): Block {
  const id = newId();
  switch (type) {
    case 'profile': return { id, type, avatar: '', align: 'center' };
    case 'heading': return { id, type, text: 'Welcome', size: 'm', align: 'center' };
    case 'text': return { id, type, text: 'Tell visitors about your shop or product.', align: 'center' };
    case 'image': return { id, type, src: '', alt: '', shape: 'wide' };
    case 'links': return { id, type, style: 'list' };
    case 'link': return { id, type, ref: '' };
    case 'button': return { id, type, label: 'Visit my shop', url: '' };
    case 'actions': return { id, type };
    case 'qr': return { id, type };
    case 'divider': return { id, type };
    case 'space': return { id, type, size: 'm' };
    case 'columns': return { id, type, cols: 2, items: [[], []] };
  }
}
export const defaultLayout = (): Layout => ({ style: { ...DEFAULT_STYLE }, blocks: [makeBlock('profile'), makeBlock('links'), makeBlock('actions')] });

/* ---------- Ready-made page designs ----------
   Each design is a full page: a style and a set of blocks. Picking one replaces the layout but keeps
   the person's name, photo-free text and links (links come from "Your links", not from the blocks). */
const B = makeBlock;
const heading = (text: string, size: 's' | 'm' | 'l' = 'm', align: Align = 'center'): Block => ({ ...B('heading'), text, size, align } as Block);
const para = (text: string, align: Align = 'center'): Block => ({ ...B('text'), text, align } as Block);
const linksAs = (style: 'list' | 'buttons' | 'icons'): Block => ({ ...B('links'), style } as Block);
const profile = (align: Align = 'center'): Block => ({ ...B('profile'), align } as Block);
const cols = (items: Block[][]): Block => ({ ...B('columns'), cols: items.length as 2 | 3, items } as Block);
const withBg = (b: Block, bg: string, pad: Pad = 'm'): Block => ({ ...b, bg, pad });
export const PAGE_DESIGNS: { key: string; name: string; note: string; make: () => Layout }[] = [
  { key: 'simple', name: 'Simple', note: 'Name, links, share', make: () => defaultLayout() },
  { key: 'business', name: 'Business card', note: 'Logo, heading, buttons, QR', make: () => ({
    style: { bg: '#EEF4FF', text: '#0B1B4D', accent: '#1D5BF0', card: '#FFFFFF', font: 'sans', radius: 'soft', button: 'solid' },
    blocks: [profile('left'), heading('Scan to visit our platform', 'l', 'left'), para('Chat on WhatsApp, call or visit our website.', 'left'), linksAs('buttons'),
      cols([[{ ...B('qr') }], [para('Online courses · Skill development · Better career', 'left')]]), B('actions')] }) },
  { key: 'shop', name: 'Shop and menu', note: 'Banner picture, offer, buttons', make: () => ({
    style: { bg: '#FFF1DC', text: '#2B2118', accent: '#E4572E', card: '#FFFFFF', font: 'serif', radius: 'round', button: 'solid' },
    blocks: [{ ...B('image'), shape: 'wide' } as Block, profile(), heading('Fresh every day', 'l'), para('Order on WhatsApp or visit us. Open 9 am to 10 pm.'),
      linksAs('buttons'), B('actions')] }) },
  { key: 'creator', name: 'Creator', note: 'Dark, round photo, icons', make: () => ({
    style: { bg: '#0F172A', text: '#F1F5F9', accent: '#38BDF8', card: '#1E293B', font: 'rounded', radius: 'round', button: 'soft' },
    blocks: [profile(), para('Videos, tips and new posts every week.'), linksAs('icons'), linksAs('buttons'), B('divider'), B('qr')] }) },
  { key: 'pro', name: 'Professional', note: 'Ocean colours, two columns', make: () => ({
    style: { bg: '#0B3C5D', text: '#FFFFFF', accent: '#F4B942', card: '#12547F', font: 'sans', radius: 'soft', button: 'outline' },
    blocks: [profile(), heading('Let us work together', 'm'), linksAs('buttons'), cols([[para('Call or WhatsApp any time between 10 am and 7 pm.', 'left')], [{ ...B('qr') }]]), B('actions')] }) },
  { key: 'event', name: 'Event', note: 'Big title, date, buttons', make: () => ({
    style: { bg: '#F8ECF7', text: '#3B1241', accent: '#A21CAF', card: '#FFFFFF', font: 'sans', radius: 'round', button: 'solid' },
    blocks: [withBg(heading('Grand Opening', 'l'), '#FFFFFF', 'l'), para('Saturday, 10 am onwards. Free entry, gifts for the first 50 visitors.'),
      linksAs('buttons'), B('qr'), B('actions')] }) },
  { key: 'minimal', name: 'Minimal', note: 'White, sharp, typewriter', make: () => ({
    style: { bg: '#FAFAF7', text: '#1F2937', accent: '#111827', card: '#FFFFFF', font: 'mono', radius: 'sharp', button: 'outline' },
    blocks: [profile('left'), B('divider'), linksAs('list'), { ...B('space'), size: 's' } as Block, B('actions')] }) },
  { key: 'nature', name: 'Fresh green', note: 'Soft green, friendly', make: () => ({
    style: { bg: '#E8F5EC', text: '#14352A', accent: '#15803D', card: '#FFFFFF', font: 'rounded', radius: 'round', button: 'soft' },
    blocks: [profile(), heading('Hello, glad you are here', 's'), linksAs('buttons'), para('Thank you for visiting!'), B('actions')] }) },
];

const hex = (v: unknown) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : '');
const pick = <T extends string>(v: unknown, ok: readonly T[], d: T): T => (ok.includes(v as T) ? (v as T) : d);
const txt = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r/g, '').trim().slice(0, max) : '');
const IMG = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const ALIGN = ['left', 'center', 'right'] as const, PAD = ['s', 'm', 'l'] as const;

export function cleanStyle(i: unknown): Style {
  const o = (i && typeof i === 'object' ? i : {}) as Record<string, unknown>;
  return { bg: hex(o.bg), text: hex(o.text), accent: hex(o.accent), card: hex(o.card),
    font: pick(o.font, ['sans', 'serif', 'rounded', 'mono'], 'sans'), radius: pick(o.radius, ['sharp', 'soft', 'round'], 'soft'), button: pick(o.button, ['solid', 'outline', 'soft'], 'solid') };
}

type Ctx = { linkIds: Set<string>; images: number; chars: number; n: number };
function cleanBlock(raw: unknown, ctx: Ctx, inColumn: boolean): Block | { error: string } | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>, type = String(o.type) as BlockType;
  if (!(type in BLOCK_LABELS)) return null;
  const id = typeof o.id === 'string' && /^[a-z0-9]{1,10}$/.test(o.id) ? o.id : `b${ctx.n}`;
  ctx.n++;
  const c: Common = { id, ...(hex(o.bg) ? { bg: hex(o.bg) } : {}), ...(o.pad && PAD.includes(o.pad as Pad) ? { pad: o.pad as Pad } : {}) };
  const align = pick(o.align, ALIGN, 'center');
  switch (type) {
    case 'profile': case 'image': {
      const src = typeof o.src === 'string' ? o.src : typeof o.avatar === 'string' ? o.avatar : '';
      if (src) {
        if (!IMG.test(src) || src.length > LIMITS.imageChars) return { error: 'A picture is too large or not a JPG, PNG or WebP. Choose a smaller one.' };
        if (++ctx.images > LIMITS.images) return { error: `Use at most ${LIMITS.images} pictures on a page.` };
        ctx.chars += src.length;
      }
      return type === 'profile' ? { ...c, type, avatar: src, align } : { ...c, type, src, alt: txt(o.alt, 120), shape: pick(o.shape, ['wide', 'square', 'round'], 'wide') };
    }
    case 'heading': return { ...c, type, text: txt(o.text, 120), size: pick(o.size, ['s', 'm', 'l'], 'm'), align };
    case 'text': return { ...c, type, text: txt(o.text, 800), align };
    case 'links': return { ...c, type, style: pick(o.style, ['list', 'buttons', 'icons'], 'list') };
    case 'link': return ctx.linkIds.has(String(o.ref)) ? { ...c, type, ref: String(o.ref) } : null;
    case 'button': {
      const url = txt(o.url, 300), label = txt(o.label, 40) || 'Open';
      // Old: a button without a valid address was dropped silently, so the person's text vanished on save.
      if (url && !linkHref('website', url)) return { error: `Check the address of the button "${label}".` };
      return { ...c, type, label, url };
    }
    case 'actions': case 'qr': case 'divider': return { ...c, type };
    case 'space': return { ...c, type, size: pick(o.size, PAD, 'm') };
    case 'columns': {
      if (inColumn) return null; // one level of columns only
      const cols = o.cols === 3 ? 3 : 2, src = Array.isArray(o.items) ? o.items : [], items: Block[][] = [];
      for (let k = 0; k < cols; k++) {
        const out: Block[] = [];
        for (const b of (Array.isArray(src[k]) ? src[k] : []).slice(0, LIMITS.perColumn)) {
          const r = cleanBlock(b, ctx, true);
          if (r && 'error' in r) return r;
          if (r) out.push(r);
        }
        items.push(out);
      }
      return { ...c, type, cols, items };
    }
  }
}

/** Cleans a layout from the browser. `linkIds` are the ids of the page's own links. */
export function cleanLayout(i: unknown, linkIds: string[]): { value: Layout } | { error: string } {
  const o = (i && typeof i === 'object' ? i : {}) as Record<string, unknown>;
  const ctx: Ctx = { linkIds: new Set(linkIds), images: 0, chars: 0, n: 0 }, blocks: Block[] = [];
  for (const b of (Array.isArray(o.blocks) ? o.blocks : []).slice(0, LIMITS.blocks)) {
    const r = cleanBlock(b, ctx, false);
    if (r && 'error' in r) return r;
    if (r) blocks.push(r);
  }
  if (ctx.chars > LIMITS.totalChars) return { error: 'Your pictures are too big together. Remove one or use smaller pictures.' };
  return { value: { style: cleanStyle(o.style), blocks } };
}
/** Reads a stored layout. An empty or broken value gives the default page. */
export function readLayout(text: string, linkIds: string[]): Layout {
  try { const r = cleanLayout(JSON.parse(text), linkIds); if ('value' in r && r.value.blocks.length) return r.value; } catch { /* use default */ }
  return defaultLayout();
}
