import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import Icon from '@/components/ui/Icon';
import { getPosts, readMinutes } from '@/collections/queries';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import { date } from '@/lib/format';
import AdSlot from '@/components/site/AdSlot';

type Props = { searchParams: Promise<{ c?: string }> };
export async function generateMetadata({ searchParams }: Props) {
  const s = await getSettings();
  return pageMeta({ title: 'Guides - clear explanations behind every tool', description: 'Plain-language guides on loans, savings, tax, images and PDF files, with worked examples.', path: '/blog/', siteName: s.site_name, noindex: !!(await searchParams).c });
}
export default async function Blog({ searchParams }: Props) {
  const c = (await searchParams).c;
  const all = await getPosts();
  const cats = [...new Set(all.map((p) => p.category).filter(Boolean))];
  const [first, ...rest] = c ? all.filter((p) => p.category === c) : all;
  return (
    <main id="main" className="container narrow">
      <h1>Guides</h1>
      <p className="muted">Clear explanations behind every tool.</p>
      <nav className="chips" aria-label="Filter guides">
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
      ) : <p className="empty">No guides yet.</p>}
      {first && <AdSlot place="blog-list" />}
      <div className="list section">
        {rest.map((p) => <Link key={p.id} href={`/blog/${p.slug}/`} className="row lift"><span className="iconwell"><Icon name="book" /></span><span className="grow">{p.title}<small>{p.category} · {readMinutes(p.body)} min</small></span><Icon name="right" /></Link>)}
      </div>
    </main>
  );
}
