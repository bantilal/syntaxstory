import Breadcrumbs from '@/components/ui/Breadcrumbs';
import AccountApp from '@/components/site/AccountApp';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: 'Your account - link pages, QR posters and tracking', description: 'Sign in to manage your link pages, see views, scans and taps, and design printable QR posters.', path: '/account/', siteName: s.site_name, noindex: true });
}
export default function AccountPage() {
  return (
    <main id="main" className="container">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Account', path: '/account/' }]} />
      <AccountApp />
    </main>
  );
}
