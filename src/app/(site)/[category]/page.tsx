import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Icon from '@/components/ui/Icon';
import AdSlot from '@/components/site/AdSlot';
import FAQ from '@/components/site/FAQ';
import HubGrid from '@/components/site/HubGrid';
import { findRedirect, getCategories, getFaqs, getPosts, getTools, readMinutes } from '@/collections/queries';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';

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
  return pageMeta({ title: cat.seo_title || cat.h1 || cat.name, description: cat.seo_description || cat.description, path: `/${cat.slug}/`, siteName: s.site_name });
}
export default async function Hub({ params }: Props) {
  const cat = await load((await params).category);
  const [tools, posts, faqs] = await Promise.all([getTools(), getPosts(), getFaqs('category', cat.id)]);
  const mine = tools.filter((t) => t.category_id === cat.id);
  const guides = posts.filter((p) => p.category.toLowerCase() === cat.name.toLowerCase()).slice(0, 3);
  return (
    <main id="main" className="container">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: cat.name, path: `/${cat.slug}/` }]} />
      <HubGrid tools={mine} label={cat.name.toLowerCase()} title={cat.h1 || cat.name} intro={cat.description} />
      <AdSlot code="H" />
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
      <FAQ items={faqs} />
    </main>
  );
}
