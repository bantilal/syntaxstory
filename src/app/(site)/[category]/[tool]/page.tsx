import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Icon from '@/components/ui/Icon';
import JsonLd from '@/components/ui/JsonLd';
import AdSlot from '@/components/site/AdSlot';
import FAQ from '@/components/site/FAQ';
import ToolRunner from '@/tools/registry';
import { schedule, byYear } from '@/tools/emi/calc';
import { findRedirect, getFaqs, getPosts, getTools, readMinutes, toolPath } from '@/collections/queries';
import { ToolVisit } from '@/components/site/RecentTools';
import { toneOf } from '@/lib/tone';
import { q } from '@/lib/db';
import { memo } from '@/lib/cache';
import { getSettings } from '@/lib/settings';
import { pageMeta, toolKeywords } from '@/lib/seo';
import { appSchema, breadcrumbSchema } from '@/lib/schema';
import { markdown } from '@/lib/markdown';
import { wordCount } from '@/lib/ad-policy';
import { date, inr } from '@/lib/format';

type Props = { params: Promise<{ category: string; tool: string }> };
async function load({ params }: Props) {
  const p = await params;
  const tools = await getTools();
  const tool = tools.find((t) => t.slug === p.tool && t.category_slug === p.category && t.status === 'live');
  if (tool) return { tool, tools };
  const r = await findRedirect(`/${p.category}/${p.tool}/`);
  if (r) (r.code === 302 ? redirect : permanentRedirect)(r.to_path);
  notFound();
}
export async function generateMetadata(props: Props) {
  const { tool } = await load(props);
  const s = await getSettings();
  return pageMeta({ title: tool.seo_title || tool.name, description: tool.seo_description || tool.short_promise, path: toolPath(tool), siteName: s.site_name, keywords: toolKeywords(tool) });
}

// Design v2: header card, slot A, then the tool and its guide on the left with related tools and guides on the right.
export default async function ToolPage(props: Props) {
  const { tool, tools } = await load(props);
  const [faqs, presets] = await Promise.all([getFaqs('tool', tool.id), memo(`presets:${tool.id}`, () => q('select id,name,width,height,max_kb from presets where tool_id=$1 order by id', [tool.id]))]);
  const named = tool.related.split(',').map((x) => tools.find((t) => t.slug === x.trim() && t.status === 'live')).filter(Boolean) as typeof tools;
  // Fill up to five with tools from the same category, so every page links to its neighbours.
  const related = [...named, ...tools.filter((t) => t.category_id === tool.category_id && t.id !== tool.id && t.status === 'live' && !named.includes(t))].slice(0, 5);
  const example = tool.component_key === 'emi' ? byYear(schedule(500000, 8.5, 60)).slice(0, 3) : null;
  const guides = (await getPosts()).filter((p) => p.tool_id === tool.id || p.category.toLowerCase() === tool.category_name.toLowerCase()).slice(0, 3);
  const tone = toneOf(tool.category_slug);
  const words = wordCount(tool.guide_body || '') + wordCount(tool.formula_text || '');
  return (
    <main id="main" className="container">
      <ToolVisit name={tool.name} path={toolPath(tool)} icon={tool.icon} tone={tone} />
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: tool.category_name, path: `/${tool.category_slug}/` }, { name: tool.name, path: toolPath(tool) }]} />
      <JsonLd data={appSchema(tool.name, tool.seo_description || tool.short_promise, toolPath(tool), tool.category_name)} />
      <JsonLd data={breadcrumbSchema([{ name: 'Home', path: '/' }, { name: tool.category_name, path: `/${tool.category_slug}/` }, { name: tool.name, path: toolPath(tool) }])} />
      <header className="card tool-head">
        <span className="iconwell" data-tone={tone}><Icon name={tool.icon} size={30} /></span>
        <div>
          <h1>{tool.name.replace(/ calculator$/, ' Calculator')}</h1>
          <p>{tool.short_promise} Free, no sign-up. By QuickToolBox from NumSkillz.</p>
          <div className="meta"><span className="badge ok"><Icon name="check" size={12} /> Free</span><span className="badge teal"><Icon name="shield" size={12} /> Runs in your browser</span><span className="badge"><Icon name="clock" size={12} /> Updated {date(tool.updated_at)}</span></div>
        </div>
      </header>
      <AdSlot place="tool-top" />
      <div className="tool-layout">
        <div className="tool-main">
          <ToolRunner componentKey={tool.component_key} presets={presets} />
          {tool.formula_text && <section className="card section"><h2 style={{ fontSize: 18 }}>How it works</h2><p className="muted" style={{ margin: 0 }}>{tool.formula_text}</p></section>}
          <AdSlot place="tool-middle" words={words} />
          {(example || tool.guide_body) && (
            <section className="card section">
              {example && (
                <>
                  <h2>Worked example</h2>
                  <p className="muted">Loan Rs 5,00,000 at 8.5 percent for 5 years</p>
                  <div className="table-wrap"><table className="nums">
                    <thead><tr><th>Year</th><th>Interest paid</th><th>Principal paid</th><th>Balance</th></tr></thead>
                    <tbody>{example.map((r) => <tr key={r.year}><td>{r.year}</td><td>{inr(r.interest)}</td><td>{inr(r.principal)}</td><td>{inr(r.balance)}</td></tr>)}</tbody>
                  </table></div>
                </>
              )}
              {tool.guide_body && <div className="prose" dangerouslySetInnerHTML={{ __html: markdown(tool.guide_body) }} />}
              <p className="small muted" style={{ margin: 0 }}>Last updated {date(tool.updated_at)}</p>
            </section>
          )}
          <AdSlot place="tool-bottom" words={words} />
          <FAQ items={faqs} />
        </div>
        <aside className="tool-aside" aria-label="More tools">
          {related.length > 0 && (
            <section className="card">
              <h2>Related tools</h2>
              <div className="mini-list">{related.map((t) => <Link key={t.id} href={toolPath(t)}><span className="iconwell" data-tone={toneOf(t.category_slug)}><Icon name={t.icon} size={16} /></span><span>{t.name}<small>{t.short_promise}</small></span></Link>)}</div>
            </section>
          )}
          {guides.length > 0 && (
            <section className="card">
              <h2>Guides</h2>
              <div className="mini-list">{guides.map((p) => <Link key={p.id} href={`/blog/${p.slug}/`}><span className="iconwell"><Icon name="book" size={16} /></span><span>{p.title}<small>{readMinutes(p.body)} min read</small></span></Link>)}</div>
            </section>
          )}
          <section className="card" style={{ background: 'var(--surface-2)' }}>
            <h2>More {tool.category_name.toLowerCase()} tools</h2>
            <p className="small muted" style={{ margin: '0 0 10px' }}>Every tool here is free and works on your phone.</p>
            <Link className="btn sm primary" href={`/${tool.category_slug}/`}>Open {tool.category_name} <Icon name="right" size={14} /></Link>
          </section>
          {/* Sidebar ad: the last block, it stays in view while the visitor scrolls the guide. */}
          <div className="aside-ad"><AdSlot place="tool-sidebar" /></div>
        </aside>
      </div>
    </main>
  );
}
