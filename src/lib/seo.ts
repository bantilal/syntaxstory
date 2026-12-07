import type { Metadata } from 'next';

export const SITE_URL = (process.env.SITE_URL || 'https://quicktoolbox.numskillz.in').replace(/\/$/, '');
export const abs = (path: string) => SITE_URL + path;
/** Comma separated keywords from Admin, Settings, SEO. */
export const splitKeywords = (text: string) => text.split(/[,\n]/).map((k) => k.trim()).filter(Boolean).slice(0, 60);

const BRAND = 'QuickToolBox by NumSkillz';
const uniq = (list: string[]) => [...new Map(list.map((k) => k.trim()).filter(Boolean).map((k) => [k.toLowerCase(), k])).values()];
/** Search phrases for one tool: the admin's own keywords first, then phrases built from its name, with the brand. */
export function toolKeywords(t: { name: string; slug: string; category_name: string; seo_keywords?: string }) {
  const n = t.name.toLowerCase();
  return uniq([...splitKeywords(t.seo_keywords ?? ''), t.name, `${n} online`, `free ${n}`, `${n} online free`, t.slug.replace(/-/g, ' '),
    `${n} QuickToolBox`, `QuickToolBox ${n}`, `NumSkillz ${n}`, `${n} NumSkillz Tools`, `${t.category_name} tools`, 'NumSkillz Tools', 'QuickToolBox', BRAND, 'NumSkillz']).slice(0, 28);
}
export function categoryKeywords(c: { name: string; seo_keywords?: string }, toolNames: string[]) {
  return uniq([...splitKeywords(c.seo_keywords ?? ''), `${c.name} tools`, `free ${c.name.toLowerCase()} tools online`, `QuickToolBox ${c.name.toLowerCase()} tools`, `NumSkillz ${c.name.toLowerCase()} tools`, ...toolNames, 'NumSkillz Tools', 'QuickToolBox', BRAND, 'NumSkillz']).slice(0, 28);
}

export function pageMeta({ title, description, path, siteName, noindex, keywords, type = 'website' }: { title: string; description: string; path: string; siteName: string; noindex?: boolean; keywords?: string[]; type?: 'website' | 'article' }): Metadata {
  return {
    title: { absolute: title.includes(siteName) ? title : (title + ` | ${siteName} by NumSkillz`).length <= 65 && siteName === 'QuickToolBox' ? `${title} | ${siteName} by NumSkillz` : `${title} | ${siteName}` },
    description,
    alternates: { canonical: abs(path) },
    ...(keywords?.length ? { keywords } : {}),
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: abs(path), siteName, type, locale: 'en_IN', images: [abs('/og/default.png')] },
    twitter: { card: 'summary_large_image', title, description },
  };
}
// Checklist used by the tool editor and the SEO manager.
export function seoChecks(p: { seo_title: string; seo_description: string; guide: string; faqCount: number }) {
  const links = (p.guide.match(/(?<!!)\[[^\]]+\]\(\//g) || []).length;
  const words = p.guide.trim() ? p.guide.trim().split(/\s+/).length : 0;
  return [
    { ok: p.seo_title.length >= 30 && p.seo_title.length <= 65, text: `Title is ${p.seo_title.length} characters (30 to 65)` },
    { ok: p.seo_description.length >= 70 && p.seo_description.length <= 160, text: `Meta description is ${p.seo_description.length} characters (70 to 160)` },
    { ok: !/^#\s/m.test(p.guide), text: 'One H1, headings in order' },
    { ok: p.faqCount > 0, text: p.faqCount ? `FAQ schema has ${p.faqCount} questions` : 'Add at least one FAQ' },
    { ok: links >= 2, text: links >= 2 ? `${links} internal links in the text` : `Add ${2 - links} more internal links` },
    { ok: words >= 500, text: `Guide has ${words} words (aim for 500 to 800)` },
  ];
}
