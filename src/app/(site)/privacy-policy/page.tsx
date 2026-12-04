import PolicyPage from '@/components/site/PolicyPage';
import ConsentLink from '@/components/site/ConsentLink';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: 'Privacy Policy', description: `What ${s.site_name} collects, how cookies and ads work, and your rights.`, path: '/privacy-policy/', siteName: s.site_name });
}
export default async function Page() {
  const s = await getSettings();
  return <PolicyPage title="Privacy Policy" path="/privacy-policy/" body={s.page_privacy} updated={s.policies_updated}><ConsentLink /></PolicyPage>;
}
