// Every spot on the site where an ad can appear. The admin picks a spot for each ad unit,
// so new ads never need a code change. [label, page group]
export const PLACES: Record<string, [string, string]> = {
  'home-top': ['Home page: below the top banner area', 'home'],
  'home-middle': ['Home page: between tool lists', 'home'],
  'home-bottom': ['Home page: above the FAQ', 'home'],
  'tool-top': ['Tool page: above the tool', 'tool'],
  'tool-middle': ['Tool page: after the tool', 'tool'],
  'tool-bottom': ['Tool page: below the guide', 'tool'],
  'tool-sidebar': ['Tool page: right sidebar, stays in view while scrolling (desktop, 300x250 or 300x600)', 'tool'],
  'hub-top': ['Category page: below the tool list', 'hub'],
  'hub-bottom': ['Category page: bottom', 'hub'],
  'guide-top': ['Blog post: above the text', 'guide'],
  'guide-inline': ['Blog post: in the middle of the article', 'guide'],
  'guide-bottom': ['Blog post: after the article', 'guide'],
  'blog-list': ['Guides list page: after the featured guide', 'guide'],
  'search-results': ['Search and all tools page: below the results', 'all'],
  'linkpage-bottom': ['Link pages (/u/name/): short banner at the bottom', 'linkpage'],
  'account-bottom': ['Account page: below the link pages and stats', 'account'],
  footer: ['Every page: above the footer', 'all'],
  generate: ['Shown while Generate is working (QR tools)', 'generate'],
};
export const PAGE_GROUPS: Record<string, string> = { home: 'Home page', tool: 'Tool pages', hub: 'Category pages', guide: 'Blog posts', all: 'All pages', generate: 'Generate button', linkpage: 'Link pages', account: 'Account page' };
export const FORMATS: Record<string, string> = { display: 'Display banner (fixed size)', 'in-article': 'In-article (fits the text)', multiplex: 'Multiplex (grid of recommendations)', 'in-feed': 'In-feed (needs a layout key)' };
export const DEVICES: Record<string, string> = { all: 'Mobile and desktop', mobile: 'Mobile only', desktop: 'Desktop only' };
export const isSize = (s: string) => /^\d{2,4}x\d{2,4}$/.test(s);

/** Splits article HTML near the middle, between top level blocks, so an ad can sit inside the text. */
export function splitMiddle(html: string): [string, string] {
  const ends: number[] = [];
  const re = /<\/p>/g; let m: RegExpExecArray | null;
  while ((m = re.exec(html))) ends.push(m.index + 4);
  if (ends.length < 4) return [html, ''];
  const open = (s: string) => (s.match(/<(ul|ol|blockquote|table|pre|div)[\s>]/g) || []).length - (s.match(/<\/(ul|ol|blockquote|table|pre|div)>/g) || []).length;
  const mid = Math.floor(ends.length / 2);
  for (let d = 0; d < ends.length; d++) {
    for (const i of [mid + d, mid - d]) {
      if (i < 1 || i >= ends.length - 1) continue;
      if (open(html.slice(0, ends[i])) === 0) return [html.slice(0, ends[i]), html.slice(ends[i])];
    }
  }
  return [html, ''];
}
