import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import JsonLd from '@/components/ui/JsonLd';
import Icon from '@/components/ui/Icon';
import { splitMiddle } from '@/lib/ad-places';
import AdSlot from '@/components/site/AdSlot';
import FAQ from '@/components/site/FAQ';
import { findRedirect, getFaqs, getPosts, getTools, readMinutes, toolPath } from '@/collections/queries';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import { articleSchema } from '@/lib/schema';
import { splitKeywords } from '@/lib/seo';
import { markdown, headings } from '@/lib/markdown';
import { date } from '@/lib/format';
import { wordCount } from '@/lib/ad-policy';

import { toneOf } from '@/lib/tone';
type Props = { params: Promise<{ slug: string }> };
async function load({ params }: Props) {
  const { slug } = await params;
  const post = (await getPosts()).find((p) => p.slug === slug);
  if (post) return post;
  const r = await findRedirect(`/blog/${slug}/`);
  if (r) (r.code === 302 ? redirect : permanentRedirect)(r.to_path);
  notFound();
}
export async function generateMetadata(props: Props) {
  const p = await load(props);
  const s = await getSettings();
  return pageMeta({ title: p.seo_title || p.title, description: p.seo_description || p.excerpt, path: `/blog/${p.slug}/`, siteName: s.site_name, type: 'article', keywords: splitKeywords(p.tags || '') });
}
export default async function Article(props: Props) {
  const p = await load(props);
  const [tools, faqs] = await Promise.all([getTools(), getFaqs('post', p.id)]);
  const tool = tools.find((t) => t.id === p.tool_id && t.status === 'live');
  const toc = headings(p.body);
  const author = p.author || 'Editorial team';
  const words = wordCount(p.body);
  return (
    <main id="main" className="container narrow">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Guides', path: '/blog/' }, { name: p.title, path: `/blog/${p.slug}/` }]} />
      <article>
        <h1>{p.title}</h1>
        <div className="actions small muted"><span className="avatar" aria-hidden="true">{author.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()}</span>By {author} · Updated {date(p.updated_at)} · {readMinutes(p.body)} min read</div>
        {toc.length > 1 && <nav className="card toc section" aria-label="On this page"><div className="label">ON THIS PAGE</div>{toc.map((h, i) => <div key={h.id}><a href={`#${h.id}`} style={{ color: 'var(--text)' }}>{i + 1}. {h.text}</a></div>)}</nav>}
        <AdSlot place="guide-top" />
        {(() => { const [a, b] = splitMiddle(markdown(p.body)); return (<><div className="prose section" dangerouslySetInnerHTML={{ __html: a }} />{b && <><AdSlot place="guide-inline" words={words} /><div className="prose" dangerouslySetInnerHTML={{ __html: b }} /></>}{!b && <AdSlot place="guide-inline" words={words} />}</>); })()}
      </article>
      <AdSlot place="guide-bottom" words={words} />
      {tool && <div className="row section try-tool"><span className="iconwell" data-tone={toneOf(tool.category_slug)}><Icon name={tool.icon} /></span><span className="grow">Try the {tool.name}<small>Use your own numbers</small></span><Link className="btn primary sm" href={toolPath(tool)}>Open tool <Icon name="right" size={14} /></Link></div>}
      <FAQ items={faqs} title="FAQ" />
      <JsonLd data={articleSchema({ ...p, author })} />
    </main>
  );
}
