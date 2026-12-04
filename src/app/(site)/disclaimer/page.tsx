import PolicyPage from '@/components/site/PolicyPage';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: 'Disclaimer', description: 'Disclaimer for using the free tools and guides on ' + s.site_name + '.', path: '/disclaimer/', siteName: s.site_name });
}
export default async function Page() {
  const s = await getSettings();
  return <PolicyPage title="Disclaimer" path="/disclaimer/" body={s.page_disclaimer} updated={s.policies_updated} />;
}
