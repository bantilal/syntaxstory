import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import Badge from '@/components/ui/Badge';
import SearchBar from '@/components/site/SearchBar';
import { getPosts, getTools, toolPath } from '@/collections/queries';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import { find } from '@/lib/find';
import AdSlot from '@/components/site/AdSlot';

type Props = { searchParams: Promise<{ q?: string }> };
export async function generateMetadata({ searchParams }: Props) {
  const s = await getSettings();
  return pageMeta({ title: 'All tools and search', description: 'Browse and search every tool and guide.', path: '/search/', siteName: s.site_name, noindex: !!(await searchParams).q });
}
export default async function Search({ searchParams }: Props) {
  const query = String((await searchParams).q || '').slice(0, 80);
  const [tools, posts] = await Promise.all([getTools(), getPosts()]);
  const all = [
    ...tools.map((t) => ({ name: t.name, path: t.status === 'live' ? toolPath(t) : '', sub: t.status === 'live' ? toolPath(t) : 'Coming soon', icon: t.icon, type: t.status === 'live' ? 'Tool' : 'Soon', text: `${t.name} ${t.short_promise} ${t.category_name}` })),
    ...posts.map((p) => ({ name: p.title, path: `/blog/${p.slug}/`, sub: `/blog/${p.slug}/`, icon: 'book', type: 'Guide', text: `${p.title} ${p.excerpt} ${p.tags}` })),
  ];
  const hits = query.trim() ? find(all, query, (a) => a.text) : all;
  return (
    <main id="main" className="container narrow">
      <h1>{query ? `Results for "${query}"` : 'All tools and guides'}</h1>
      <SearchBar key={query} initial={query} items={all.filter((a) => a.path)} />
      <p className="muted small section">{hits.length} results</p>
      <div className="list">
        {hits.map((h) => {
          const body = <><span className="iconwell"><Icon name={h.icon} /></span><span className="grow">{h.name}<small>{h.sub}</small></span><Badge>{h.type}</Badge></>;
          return h.path ? <Link key={h.name} href={h.path} className="row lift">{body}</Link> : <div key={h.name} className="row">{body}</div>;
        })}
        {!hits.length && <div className="well empty">Nothing found. <Link href="/search/">See everything</Link></div>}
      </div>
      <AdSlot place="search-results" />
    </main>
  );
}
