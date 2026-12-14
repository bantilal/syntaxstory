import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import GuideCard from '@/components/site/GuideCard';
import { getPosts, readMinutes } from '@/collections/queries';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import { date } from '@/lib/format';
import AdSlot from '@/components/site/AdSlot';

type Props = { searchParams: Promise<{ c?: string }> };
export async function generateMetadata({ searchParams }: Props) {
  const s = await getSettings();
  return pageMeta({ title: 'Blogs and guides - tools, new technology and learning', description: 'Plain-language blogs on QR codes, PDF and image tools, money, new technology and learning with NumSkillz.', path: '/blog/', siteName: s.site_name, noindex: !!(await searchParams).c });
}
export default async function Blog({ searchParams }: Props) {
  const c = (await searchParams).c;
  const all = await getPosts();
  const cats = [...new Set(all.map((p) => p.category).filter(Boolean))];
  const [first, ...rest] = c ? all.filter((p) => p.category === c) : all;
  return (
    <main id="main" className="container narrow">
      <h1>Blogs</h1>
      <p className="muted">New technology, tool how-tos and learning tips.</p>
      <nav className="chips" aria-label="Filter blogs">
        <Link className="chip" href="/blog/" aria-current={!c ? 'page' : undefined}>All</Link>
        {cats.map((x) => <Link key={x} className="chip" href={`/blog/?c=${encodeURIComponent(x)}`} aria-current={c === x ? 'page' : undefined}>{x}</Link>)}
      </nav>
      {first ? (
        <Link href={`/blog/${first.slug}/`} className="card lg tile lift section" style={{ position: 'relative', overflow: 'hidden' }}>
          <span className="orb" style={{ width: 220, height: 220, right: -40, top: -60 }} />
          <span><Badge tone="teal">Featured</Badge></span>
          <h2 style={{ margin: 0 }}>{first.title}</h2><p>{first.excerpt}</p>
          <p className="small">{readMinutes(first.body)} min read · Updated {date(first.updated_at)}</p>
        </Link>
      ) : <p className="empty">No blogs yet.</p>}
      {first && <AdSlot place="blog-list" />}
      {/* Old: a plain list of rows. Cards are easier to scan. */}
      <div className="grid guide-grid section">{rest.map((p) => <GuideCard key={p.id} post={p} />)}</div>
    </main>
  );
}
