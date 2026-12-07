import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Icon from '@/components/ui/Icon';
import JsonLd from '@/components/ui/JsonLd';
import AdSlot from '@/components/site/AdSlot';
import FAQ from '@/components/site/FAQ';
import ToolRunner from '@/tools/registry';
import { schedule, byYear } from '@/tools/emi/calc';
import { findRedirect, getFaqs, getTools, toolPath } from '@/collections/queries';
import { q } from '@/lib/db';
import { memo } from '@/lib/cache';
import { getSettings } from '@/lib/settings';
import { pageMeta, toolKeywords } from '@/lib/seo';
import { appSchema, breadcrumbSchema } from '@/lib/schema';
import { markdown } from '@/lib/markdown';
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

// Order is fixed by design page 14: title, slot A, tool, how it works, slot B, worked example, FAQ, related.
export default async function ToolPage(props: Props) {
  const { tool, tools } = await load(props);
  const [faqs, presets] = await Promise.all([getFaqs('tool', tool.id), memo(`presets:${tool.id}`, () => q('select id,name,width,height,max_kb from presets where tool_id=$1 order by id', [tool.id]))]);
  const related = tool.related.split(',').map((x) => tools.find((t) => t.slug === x.trim() && t.status === 'live')).filter(Boolean).slice(0, 3) as typeof tools;
  const example = tool.component_key === 'emi' ? byYear(schedule(500000, 8.5, 60)).slice(0, 3) : null;
  return (
    <main id="main" className="container">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: tool.category_name, path: `/${tool.category_slug}/` }, { name: tool.name, path: toolPath(tool) }]} />
      <div className="actions" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div><h1>{tool.name.replace(/ calculator$/, ' Calculator')}</h1><p className="muted" style={{ margin: 0 }}>{tool.short_promise} Free, no sign-up. By QuickToolBox from NumSkillz.</p></div>
        <span className="badge teal"><Icon name="shield" size={12} /> Runs in your browser</span>
      </div>
      <JsonLd data={appSchema(tool.name, tool.seo_description || tool.short_promise, toolPath(tool), tool.category_name)} />
      <JsonLd data={breadcrumbSchema([{ name: 'Home', path: '/' }, { name: tool.category_name, path: `/${tool.category_slug}/` }, { name: tool.name, path: toolPath(tool) }])} />
      <AdSlot place="tool-top" />
      <ToolRunner componentKey={tool.component_key} presets={presets} />
      {tool.formula_text && <section className="card section"><h2 style={{ fontSize: 16 }}>How it works</h2><p className="muted" style={{ margin: 0 }}>{tool.formula_text}</p></section>}
      <AdSlot place="tool-middle" />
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
      <AdSlot place="tool-bottom" />
      <FAQ items={faqs} />
      {related.length > 0 && (
        <section className="section">
          <h2>Related tools</h2>
          <div className="grid">{related.map((t) => <Link key={t.id} className="row lift" href={toolPath(t)}><span className="iconwell"><Icon name={t.icon} /></span><span className="grow">{t.name}<small>{t.short_promise}</small></span><Icon name="right" /></Link>)}</div>
        </section>
      )}
    </main>
  );
}
