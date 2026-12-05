import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import ConsentBanner from '@/components/site/ConsentBanner';
import PageView from '@/components/site/PageView';
import { getCategories } from '@/collections/queries';
import { getSettings } from '@/lib/settings';

export async function generateMetadata() {
  const s = await getSettings();
  return {
    ...(s.search_verification ? { verification: { google: s.search_verification } } : {}),
    ...(s.adsense_id ? { other: { 'google-adsense-account': s.adsense_id } } : {}),
  };
}
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [cats, s] = await Promise.all([getCategories(), getSettings()]);
  const items = [...cats.map((c) => ({ name: c.name, path: `/${c.slug}/`, icon: c.icon })), { name: 'Guides', path: '/blog/', icon: 'book' }];
  return (
    <div data-effects={s.reduce_effects === '1' ? 'reduced' : undefined}>
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader siteName={s.site_name} items={items} />
      {children}
      {/* AdSense code. Ad requests stay paused until the visitor accepts all cookies. */}
      {s.adsense_id && (
        <>
          <script dangerouslySetInnerHTML={{ __html: '(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1' }} />
          <script suppressHydrationWarning defer src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(s.adsense_id)}`} crossOrigin="anonymous" />
        </>
      )}
      <SiteFooter siteName={s.site_name} />
      <ConsentBanner enabled={s.consent_banner === '1'} gaId={s.ga_id} adsId={s.adsense_id} />
      <PageView />
    </div>
  );
}
