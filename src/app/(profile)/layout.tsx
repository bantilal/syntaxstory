// Public link pages (/u/name/) and QR redirects. Link pages load the same AdSense code, cookie
// banner and page-view counter as the main site, so ads and analytics work there too.
import ConsentBanner from '@/components/site/ConsentBanner';
import PageView from '@/components/site/PageView';
import { getSettings } from '@/lib/settings';
import { adsClient, adsScriptUrl } from '@/lib/ads';

// Old: export default function ProfileLayout({ children }) { return <>{children}</>; } // no ads or consent on link pages
export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const client = adsClient(s.adsense_id);
  return (
    <>
      {client && <script async src={adsScriptUrl(client)} crossOrigin="anonymous" />}
      {children}
      <ConsentBanner enabled={s.consent_banner === '1'} gaId={s.ga_id} adsId={client} gtmId={s.gtm_id} pixelId={s.meta_pixel_id} />
      <PageView />
    </>
  );
}
