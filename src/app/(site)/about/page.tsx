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
  return (
    <main id="main" className="container narrow">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'About', path: '/about/' }]} />
      <h1>About {s.site_name}</h1>
      <p className="muted">{s.page_about}</p>
      <div className="list">
        {[['shield', 'Private', 'Files stay in your browser'], ['check', 'Checked', 'Formulas are tested'], ['mail', 'Reachable', s.contact_email], ['users', s.author_name, 'Developer and editor']].map(([i, t, d]) => (
          <div key={i} className="row"><span className="iconwell"><Icon name={i} /></span><span className="grow">{t}<small>{d}</small></span></div>
        ))}
      </div>
    </main>
  );
}
