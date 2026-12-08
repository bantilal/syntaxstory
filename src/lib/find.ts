// Forgiving search used by the search box and the search page.
// A query matches when every word is found in the text, either as typed, through a
// common other word (photo -> image), or with one or two typing mistakes (pfd -> pdf).

const OTHER: Record<string, string[]> = {
  photo: ['image', 'picture'], pic: ['image'], picture: ['image'], img: ['image'], jpeg: ['jpg'],
  loan: ['emi'], interest: ['emi', 'fd', 'simple'], tax: ['gst'], salary: ['salary', 'ctc'],
  reduce: ['compress'], shrink: ['compress'], size: ['resize', 'compress'], combine: ['merge'], join: ['merge'],
  scan: ['qr'], barcode: ['qr'], whatsapp: ['whatsapp'], wifi: ['wi-fi', 'wifi'], dollar: ['usd'], rupee: ['inr'],
};

/** Typing mistakes between two short words: a wrong, missing, extra or swapped letter counts as one. */
export function distance(a: string, b: string, limit = 2): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const words = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** 0 = no match; higher is a better match. */
export function matchScore(query: string, text: string): number {
  const asked = words(query);
  if (!asked.length) return 0;
  const hay = text.toLowerCase();
  const tokens = words(text);
  let score = 0;
  for (const w of asked) {
    if (hay.includes(w)) { score += 3; continue; }
    if ((OTHER[w] ?? []).some((o) => hay.includes(o))) { score += 2; continue; }
    const limit = w.length >= 7 ? 2 : w.length >= 3 ? 1 : 0;
    if (limit && tokens.some((t) => distance(w, t, limit) <= limit || (t.length > w.length && distance(w, t.slice(0, w.length), limit) <= limit))) { score += 1; continue; }
    return 0;
  }
  return score;
}

/** Items that match, best first. */
export function find<T>(items: T[], query: string, text: (item: T) => string): T[] {
  return items.map((item) => ({ item, s: matchScore(query, text(item)) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.item);
}
