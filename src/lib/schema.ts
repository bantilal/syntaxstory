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
export const appSchema = (name: string, description: string, path: string) => ({
  '@context': 'https://schema.org', '@type': 'WebApplication', name, description, url: abs(path),
  applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
});
export const articleSchema = (p: { title: string; excerpt: string; author: string; updated_at: Date; slug: string }) => ({
  '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.excerpt,
  author: { '@type': 'Person', name: p.author }, dateModified: new Date(p.updated_at).toISOString(), mainEntityOfPage: abs(`/blog/${p.slug}/`),
});
export const siteSchema = (name: string) => ({
  '@context': 'https://schema.org', '@type': 'WebSite', name, alternateName: ['QuickToolBox by NumSkillz', 'NumSkillz QuickToolBox', 'quicktoolbox.numskillz.in'], url: abs('/'),
  publisher: { '@type': 'Organization', name: 'NumSkillz', url: 'https://numskillz.in', logo: abs('/icons/icon.svg') },
  potentialAction: { '@type': 'SearchAction', target: abs('/search/?q={search_term_string}'), 'query-input': 'required name=search_term_string' },
});
