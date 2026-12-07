import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import ConsentBanner from '@/components/site/ConsentBanner';
import AdSlot from '@/components/site/AdSlot';
import PageView from '@/components/site/PageView';
import { getCategories } from '@/collections/queries';
import { getSettings } from '@/lib/settings';
import { adsClient, adsScriptUrl } from '@/lib/ads';
import { splitKeywords } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  const client = adsClient(s.adsense_id);
  const other: Record<string, string> = {};
  if (client) other['google-adsense-account'] = client;
  if (s.bing_verification) other['msvalidate.01'] = s.bing_verification;
  const keywords = splitKeywords(s.seo_keywords);
  return {
    ...(s.search_verification ? { verification: { google: s.search_verification } } : {}),
    ...(keywords.length ? { keywords } : {}),
    ...(Object.keys(other).length ? { other } : {}),
  };
}
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [cats, s] = await Promise.all([getCategories(), getSettings()]);
  const items = [...cats.map((c) => ({ name: c.name, path: `/${c.slug}/`, icon: c.icon })), { name: 'Link page', path: '/account/', icon: 'qr' }, { name: 'Guides', path: '/blog/', icon: 'book' }];
  const client = adsClient(s.adsense_id);
  return (
    <div data-effects={s.reduce_effects === '1' ? 'reduced' : undefined}>
      {/* AdSense code from src/config/ads.ts. React places async scripts in <head>. */}
      {client && <script async src={adsScriptUrl(client)} crossOrigin="anonymous" />}
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader siteName={s.site_name} items={items} />
      {children}
      <AdSlot place="footer" />
      <SiteFooter siteName={s.site_name} />
      <ConsentBanner enabled={s.consent_banner === '1'} gaId={s.ga_id} adsId={client} gtmId={s.gtm_id} pixelId={s.meta_pixel_id} />
      <PageView />
    </div>
  );
}
