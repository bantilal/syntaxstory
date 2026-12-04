import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import Badge from '@/components/ui/Badge';
import Topbar from '@/components/admin/Topbar';
import { allPosts, allTools, attention, INDEX_LABEL, viewsByDay, viewsByPath } from '@/collections/admin';
import { getCategories, toolPath } from '@/collections/queries';
import { can, requireUser, type Area } from '@/lib/auth';
import { getSettings } from '@/lib/settings';

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const user = await requireUser();
  const days = (await searchParams).days === '90' ? 90 : 28;
  const [s, tools, posts, cats, items, views, series] = await Promise.all([getSettings(), allTools(), allPosts(), getCategories(), attention(), viewsByPath(28), viewsByDay(days)]);
  // Show only the shortcuts this role can open.
  const areaOf = (href: string): Area => /\/(seo|redirects)\//.test(href) ? 'seo' : href.includes('/ads/') ? 'ads' : 'content';
  const todo = items.filter((i) => can(user.role, areaOf(i.href)));
  const actions = ([['New tool', '/admin/tools/new/', 'plus'], ['New guide', '/admin/guides/new/', 'book'], ['Refresh sitemap', '/admin/seo/', 'search'], ['Ad slots', '/admin/ads/', 'megaphone']] as const).filter(([, href]) => can(user.role, areaOf(href)));
  const live = tools.filter((t) => t.status === 'live' && t.visible);
  const pages = live.length + posts.filter((p) => p.status === 'live').length + cats.length + 7;
  const indexed = live.filter((t) => t.index_status === 'indexed').length;
  const visits = [...views.values()].reduce((a, b) => a + b, 0);
  const top = [...live].sort((a, b) => (views.get(toolPath(b)) ?? 0) - (views.get(toolPath(a)) ?? 0)).slice(0, 3);
  const max = Math.max(1, ...series);
  const points = series.map((v, i) => `${(i / (series.length - 1)) * 600},${150 - (v / max) * 140}`).join(' ');
  const hour = Number(new Date().toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }));
  const stats: [string, string, string][] = [
    ['eye', visits.toLocaleString('en-IN'), 'Page views, 28 days'], ['layers', String(pages), 'Pages live'],
    ['search', `${indexed} / ${live.length}`, 'Tool pages indexed'], ['rupee', s.ad_earnings ? `Rs ${s.ad_earnings}` : '-', 'Ad earnings (manual entry)'],
  ];
  return (
    <>
      <Topbar title={`Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}`} sub={`Site analytics, last 28 days · ${user.name}`} />
      <div className="stats">{stats.map(([icon, value, label]) => <div key={label} className="card stat lift"><span className="iconwell"><Icon name={icon} /></span><b>{value}</b><span className="small muted">{label}</span></div>)}</div>
      <div className="split">
        <section className="card">
          <div className="kv"><h3>Traffic</h3><div className="tabs"><Link href="/admin/dashboard/" aria-current={days === 28 ? 'page' : undefined}>28 days</Link><Link href="/admin/dashboard/?days=90" aria-current={days === 90 ? 'page' : undefined}>90 days</Link></div></div>
          <div className="well section"><svg className="chart" viewBox="0 0 600 160" preserveAspectRatio="none" role="img" aria-label={`Page views per day for ${days} days, highest ${max}`}>
            {[40, 80, 120].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="var(--line)" strokeDasharray="4 6" />)}
            <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg></div>
          <p className="small muted" style={{ margin: '8px 0 0' }}>Page views counted by this site. Search clicks are in Google Search Console.</p>
        </section>
        <section className="card">
          <div className="kv"><h3>Needs attention</h3><span><Badge tone="warn">{todo.length}</Badge></span></div>
          <div className="list">{todo.slice(0, 4).map((i) => <Link key={i.title + i.note} href={i.href} className="row"><span className="iconwell"><Icon name={i.icon} /></span><span className="grow">{i.title}<small>{i.note}</small></span><Icon name="right" size={14} /></Link>)}{!todo.length && <p className="muted">All clear.</p>}</div>
        </section>
      </div>
      <div className="split">
        <section className="card">
          <h3>Top tools this month</h3>
          <div className="table-wrap"><table><thead><tr><th>Tool</th><th>Views</th><th>Google</th></tr></thead>
            <tbody>{top.map((t) => <tr key={t.id}><td><b>{t.name}</b></td><td className="nums">{views.get(toolPath(t)) ?? 0}</td><td><Badge>{INDEX_LABEL[t.index_status]}</Badge></td></tr>)}</tbody></table></div>
        </section>
        <section className="card">
          <h3>Quick actions</h3>
          <div className="actions">{actions.map(([label, href, icon]) => <Link key={href} className="btn" href={href}><Icon name={icon} /> {label}</Link>)}</div>
        </section>
      </div>
    </>
  );
}
