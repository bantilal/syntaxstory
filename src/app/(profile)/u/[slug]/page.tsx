import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import PageRender from '@/components/site/PageRender';
import { countView, getProfile } from '@/lib/link-hub';
import { abs } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const p = await getProfile((await params).slug.toLowerCase());
  return { title: p ? `${p.name} - contact links` : 'Page not found', robots: { index: false, follow: true } };
}
export default async function ProfilePage({ params }: Props) {
  const slug = (await params).slug.toLowerCase();
  const [p, s] = await Promise.all([getProfile(slug), getSettings()]);
  if (!p) notFound();
  countView(slug).catch(() => {});
  const url = abs(`/u/${p.slug}/`);
  const wantsQr = JSON.stringify(p.layout.blocks).includes('"type":"qr"');
  const qr = wantsQr ? await QRCode.toString(url, { type: 'svg', margin: 1, color: { dark: '#14253D', light: '#FFFFFF' } }) : '';
  return (
    <main id="main" className="hubpage hubpage-pv" data-hub={p.theme}>
      <PageRender profile={p} layout={p.layout} url={url} qrSvg={qr} fill>
        <p className="hub-foot small pv-madeby"><Link href="/qr-code/link-hub/"><Icon name="link" size={12} /> Make your own page with {s.site_name}</Link></p>
      </PageRender>
    </main>
  );
}
