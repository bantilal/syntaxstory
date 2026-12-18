// Where ads may show. AdSense rejects sites that put ads on pages with little text ("low value content"),
// so ads appear only inside real articles and tool guides, never on menus, results, sign-in or link pages.

/** Words of own text a page needs before it may show an ad in that spot. */
const NEEDS_WORDS: Record<string, number> = {
  'tool-middle': 300,
  'tool-bottom': 300,
  'guide-inline': 500,
  'guide-bottom': 500,
  'home-middle': 0,
};

/** True when an ad may be drawn in this spot. `words` is the length of the page's own text. */
export function adAllowed(place: string, words = 0): boolean {
  const need = NEEDS_WORDS[place];
  if (need === undefined) return false; // every other spot (top of page, sidebar, footer, lists, search, account, link pages) stays empty
  return words >= need;
}

export const wordCount = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);
