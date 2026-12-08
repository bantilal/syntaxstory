import Link from 'next/link';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Icon from '@/components/ui/Icon';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: `About ${s.site_name}`, description: s.page_about.slice(0, 155), path: '/about/', siteName: s.site_name });
}
export default async function About() {
  const s = await getSettings();
  const cards: [string, string, string, string][] = [
    ['shield', 'violet', 'Private by design', 'Photos and PDFs are processed in your own browser. Nothing is uploaded to a server.'],
    ['check', 'green', 'Checked formulas', 'Every calculator is tested against worked examples, and guides show when they were last updated.'],
    ['bolt', 'amber', 'Fast and free', 'No sign-up, no watermark and no daily limit on the basic tools. Pages open quickly on a phone.'],
    ['mail', 'blue', 'Reachable', `Found a mistake or want a new tool? Write to ${s.contact_email}.`],
  ];
  return (
    <main id="main" className="container narrow">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'About', path: '/about/' }]} />
      <header className="card tool-head">
        <span className="logo-mark" style={{ width: 64, height: 64, borderRadius: 20 }}><Icon name="layers" size={30} /></span>
        <div><h1>About {s.site_name}</h1><p>{s.page_about}</p>
          <div className="meta"><span className="badge teal">NumSkillz Tools</span><span className="badge">By {s.author_name}</span></div></div>
      </header>
      <section className="section about-grid">
        {cards.map(([i, tone, t, d]) => <div key={t} className="card"><span className="iconwell" data-tone={tone}><Icon name={i} /></span><h2>{t}</h2><p>{d}</p></div>)}
      </section>
      <section className="section band">
        <div><span className="kicker">A NumSkillz product</span><h2>Part of the NumSkillz family</h2><p>NumSkillz builds simple products for students and small businesses. QuickToolBox is its free tools website.</p></div>
        <div className="actions" style={{ justifyContent: 'flex-end' }}><a className="btn white" href="https://numskillz.in" rel="noopener">Visit NumSkillz</a><Link className="btn" href="/contact/">Contact us</Link></div>
      </section>
    </main>
  );
}
