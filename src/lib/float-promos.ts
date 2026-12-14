// The moving strip at the bottom of the site. Admin, Ads holds the owner's own adverts, one per line:
//   Text shown | https://address
// Only https addresses and pages of this site ("/...") are accepted.
export type Promo = { label: string; href: string };
export const MAX_PROMOS = 6;

export const NUMSKILLZ_PROMO: Promo = { label: 'NumSkillz: practise maths and aptitude', href: 'https://numskillz.in' };

const safe = (href: string) => /^https:\/\/[^\s"<>]+$/i.test(href) || /^\/(?!\/)[^\s"<>\\]*$/.test(href);

export function parsePromos(text: string): { promos: Promo[]; bad: string[] } {
  const promos: Promo[] = [], bad: string[] = [];
  for (const line of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const at = line.lastIndexOf('|');
    const label = line.slice(0, at).trim().slice(0, 60), href = line.slice(at + 1).trim();
    if (at < 0 || !label || !safe(href)) bad.push(line);
    else if (promos.length < MAX_PROMOS) promos.push({ label, href });
  }
  return { promos, bad };
}

/** The strip: NumSkillz first, then the owner's adverts spread between the tools. */
export function stripItems(tools: Promo[], text: string): (Promo & { ad?: boolean })[] {
  const ads = [NUMSKILLZ_PROMO, ...parsePromos(text).promos].map((p) => ({ ...p, ad: true }));
  const out: (Promo & { ad?: boolean })[] = [];
  const gap = Math.max(1, Math.ceil(tools.length / ads.length));
  ads.forEach((ad, i) => out.push(ad, ...tools.slice(i * gap, (i + 1) * gap)));
  return out;
}
