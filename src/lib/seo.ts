import type { Metadata } from 'next';

export const SITE_URL = (process.env.SITE_URL || 'https://quicktoolbox.numskillz.in').replace(/\/$/, '');
export const abs = (path: string) => SITE_URL + path;
/** Comma separated keywords from Admin, Settings, SEO. */
export const splitKeywords = (text: string) => text.split(/[,\n]/).map((k) => k.trim()).filter(Boolean).slice(0, 40);

export function pageMeta({ title, description, path, siteName, noindex, keywords, type = 'website' }: { title: string; description: string; path: string; siteName: string; noindex?: boolean; keywords?: string[]; type?: 'website' | 'article' }): Metadata {
  return {
    title: { absolute: title.includes(siteName) ? title : `${title} | ${siteName}` },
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
