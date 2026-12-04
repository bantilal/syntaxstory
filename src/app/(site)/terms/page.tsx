import PolicyPage from '@/components/site/PolicyPage';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: 'Terms', description: 'Terms for using the free tools and guides on ' + s.site_name + '.', path: '/terms/', siteName: s.site_name });
}
export default async function Page() {
  const s = await getSettings();
  return <PolicyPage title="Terms" path="/terms/" body={s.page_terms} updated={s.policies_updated} />;
}
