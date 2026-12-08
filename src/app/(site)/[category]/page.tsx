import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Icon from '@/components/ui/Icon';
import AdSlot from '@/components/site/AdSlot';
import FAQ from '@/components/site/FAQ';
import HubGrid from '@/components/site/HubGrid';
import { findRedirect, getCategories, getFaqs, getPosts, getTools, readMinutes } from '@/collections/queries';
import { getSettings } from '@/lib/settings';
import JsonLd from '@/components/ui/JsonLd';
import { pageMeta, abs, categoryKeywords } from '@/lib/seo';
import { breadcrumbSchema } from '@/lib/schema';
import { toneOf } from '@/lib/tone';
import { toolPath } from '@/collections/queries';

type Props = { params: Promise<{ category: string }> };
async function load(slug: string) {
  const cat = (await getCategories()).find((c) => c.slug === slug);
  if (cat) return cat;
  const r = await findRedirect(`/${slug}/`);
  if (r) (r.code === 302 ? redirect : permanentRedirect)(r.to_path);
  notFound();
}
export async function generateMetadata({ params }: Props) {
  const cat = await load((await params).category);
  const s = await getSettings();
  return pageMeta({ title: cat.seo_title || cat.h1 || cat.name, description: cat.seo_description || cat.description, path: `/${cat.slug}/`, siteName: s.site_name, keywords: categoryKeywords(cat, (await getTools()).filter((t) => t.category_slug === cat.slug).map((t) => t.name)) });
}
export default async function Hub({ params }: Props) {
  const cat = await load((await params).category);
  const [tools, posts, faqs] = await Promise.all([getTools(), getPosts(), getFaqs('category', cat.id)]);
  const mine = tools.filter((t) => t.category_id === cat.id);
  const guides = posts.filter((p) => p.category.toLowerCase() === cat.name.toLowerCase()).slice(0, 6);
  return (
    <main id="main" className="container">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: cat.name, path: `/${cat.slug}/` }]} />
      <JsonLd data={[breadcrumbSchema([{ name: 'Home', path: '/' }, { name: cat.name, path: `/${cat.slug}/` }]), { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: mine.filter((t) => t.status === 'live').map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: abs(toolPath(t)) })) }]} />
      <HubGrid tools={mine} label={cat.name.toLowerCase()} title={cat.h1 || cat.name} intro={cat.description} icon={cat.icon} tone={toneOf(cat.slug)} />
      <AdSlot place="hub-top" />
      <div className="grid two section">
        <section className="card">
          <h2 style={{ fontSize: 17 }}>Guides for {cat.name.toLowerCase()}</h2>
          <div className="list">
            {guides.map((p) => <Link key={p.id} href={`/blog/${p.slug}/`} className="row"><span className="iconwell"><Icon name="book" /></span><span className="grow">{p.title}</span><span className="small muted">{readMinutes(p.body)} min read</span></Link>)}
            {!guides.length && <p className="muted">Guides are on the way.</p>}
          </div>
        </section>
        <section className="card"><h2 style={{ fontSize: 17 }}>About these {cat.slug === 'finance' ? 'calculators' : 'tools'}</h2><p className="muted">{cat.note}</p></section>
      </div>
      {mine.filter((t) => t.status === 'live').length > 0 && (
        <section className="card section">
          <h2 style={{ fontSize: 17 }}>What each {cat.name.toLowerCase()} tool does</h2>
          <div className="list">
            {mine.filter((t) => t.status === 'live').map((t) => <Link key={t.id} href={toolPath(t)} className="row"><span className="iconwell" data-tone={toneOf(cat.slug)}><Icon name={t.icon} /></span><span className="grow"><b>{t.name}</b><small>{t.short_promise}</small></span><span className="small muted">How to use</span><Icon name="right" /></Link>)}
          </div>
        </section>
      )}
      <AdSlot place="hub-bottom" />
      <FAQ items={faqs} />
    </main>
  );
}
