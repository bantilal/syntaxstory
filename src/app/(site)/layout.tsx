import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import ConsentBanner from '@/components/site/ConsentBanner';
import AdSlot from '@/components/site/AdSlot';
import PageView from '@/components/site/PageView';
import FloatingStrip from '@/components/site/FloatingStrip';
import FooterAd from '@/components/site/FooterAd';
import { stripItems } from '@/lib/float-promos';
import { getCategories, getTools, toolPath } from '@/collections/queries';
import { toneOf } from '@/lib/tone';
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
  const [cats, s, tools] = await Promise.all([getCategories(), getSettings(), getTools()]);
  const live = tools.filter((t) => t.status === 'live');
  const groups = cats.map((c) => ({ name: c.name, path: `/${c.slug}/`, icon: c.icon, tone: toneOf(c.slug), tools: live.filter((t) => t.category_id === c.id).map((t) => ({ name: t.name, path: toolPath(t) })) }));
  const items = [{ name: 'Link page', path: '/qr-code/link-hub/', icon: 'qr' }, { name: 'Blogs', path: '/blog/', icon: 'book' }, { name: 'About', path: '/about/', icon: 'layers' }];
  const popular = ['qr-code-generator', 'compress-image', 'pdf-to-jpg', 'merge-pdf', 'emi-calculator', 'photo-signature-resizer'].map((x) => live.find((t) => t.slug === x)).filter(Boolean).map((t) => ({ name: t!.name, path: toolPath(t!) }));
  const client = adsClient(s.adsense_id);
  return (
    <div data-effects={s.reduce_effects === '1' ? 'reduced' : undefined}>
      {/* AdSense code from src/config/ads.ts. React places async scripts in <head>. */}
      {client && <script async src={adsScriptUrl(client)} crossOrigin="anonymous" />}
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader siteName={s.site_name} groups={groups} items={items} />
      {children}
      <FooterAd><AdSlot place="footer" /></FooterAd>
      <SiteFooter siteName={s.site_name} groups={groups} popular={popular} />
      {s.float_banner === '1' && <FloatingStrip items={stripItems([{ label: 'Read our blogs', href: '/blog/' }, ...popular.map((t) => ({ label: t.name, href: t.path }))], s.float_promos)} />}
      <ConsentBanner enabled={s.consent_banner === '1'} gaId={s.ga_id} adsId={client} gtmId={s.gtm_id} pixelId={s.meta_pixel_id} />
      <PageView />
    </div>
  );
}
