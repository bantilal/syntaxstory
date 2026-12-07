// JSON-LD structured data builders.
import { abs } from './seo';

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});
export const faqSchema = (faqs: { question: string; answer: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
});
export const appSchema = (name: string, description: string, path: string, category = '') => ({
  '@context': 'https://schema.org', '@type': 'WebApplication', name, alternateName: [`QuickToolBox ${name}`, `${name} by NumSkillz`, `NumSkillz ${name}`, `NumSkillz Tools ${name}`], description, url: abs(path),
  applicationCategory: 'UtilitiesApplication', applicationSubCategory: category || undefined, operatingSystem: 'Any', browserRequirements: 'Requires a modern web browser',
  isAccessibleForFree: true, inLanguage: 'en-IN', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  isPartOf: { '@type': 'WebSite', '@id': abs('/#website'), name: 'QuickToolBox' }, publisher: orgSchema, creator: orgSchema,
});
/** The company behind the site. Same name everywhere so search engines learn the brand: NumSkillz, with a z. */
export const orgSchema = {
  '@type': 'Organization', '@id': 'https://numskillz.in/#org', name: 'NumSkillz', alternateName: ['Numskillz', 'Num Skillz', 'NumSkillz.in', 'numskillz.in'],
  url: 'https://numskillz.in', logo: abs('/icons/icon.svg'), brand: [{ '@type': 'Brand', name: 'QuickToolBox' }, { '@type': 'Brand', name: 'NumSkillz Tools' }],
};
export const articleSchema = (p: { title: string; excerpt: string; author: string; updated_at: Date; slug: string }) => ({
  '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.excerpt,
  author: { '@type': 'Organization', name: p.author || 'NumSkillz team', url: 'https://numskillz.in' }, publisher: orgSchema,
  dateModified: new Date(p.updated_at).toISOString(), mainEntityOfPage: abs(`/blog/${p.slug}/`),
});
export const siteSchema = (name: string) => ({
  '@context': 'https://schema.org', '@type': 'WebSite', '@id': abs('/#website'), name,
  alternateName: ['QuickToolBox by NumSkillz', 'NumSkillz Tools', 'NumSkillz Online Tools', 'NumSkillz Free Tools', 'NumSkillz ToolBox', 'Quick Tool Box', 'Quick ToolBox', 'Quick Tool Box by NumSkillz', 'NumSkillz QuickToolBox', 'quicktoolbox.numskillz.in'],
  url: abs('/'), inLanguage: 'en-IN', description: 'NumSkillz Tools: free online tools by NumSkillz: QR codes, PDF and image tools, and calculators.',
  publisher: orgSchema,
  potentialAction: { '@type': 'SearchAction', target: abs('/search/?q={search_term_string}'), 'query-input': 'required name=search_term_string' },
});
