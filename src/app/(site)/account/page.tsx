import Breadcrumbs from '@/components/ui/Breadcrumbs';
import AccountApp from '@/components/site/AccountApp';
import { getSettings } from '@/lib/settings';
import { pageMeta, SITE_URL } from '@/lib/seo';
import AdSlot from '@/components/site/AdSlot';
import QrHistory from '@/components/site/QrHistory';
import { currentMember } from '@/lib/member';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: 'Your account - link pages, QR posters and tracking', description: 'Sign in to manage your link pages, see views, scans and taps, and design printable QR posters.', path: '/account/', siteName: s.site_name, noindex: true });
}
export default async function AccountPage() {
  // Google ads only for signed-in people: AdSense does not allow ads on a bare sign-in screen.
  const member = await currentMember();
  return (
    <main id="main" className="container">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Account', path: '/account/' }]} />
      <AccountApp siteUrl={SITE_URL} />
      <QrHistory />
      {member && <AdSlot place="account-bottom" />}
    </main>
  );
}
