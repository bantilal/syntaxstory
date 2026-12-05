import type { Metadata, Viewport } from 'next';
import '@/styles/index.css';
import { SITE_URL } from '@/lib/seo';

// Pages are rendered on the server per request, so admin changes are live at once.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), icons: { icon: '/icons/icon.svg' } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#E8ECF3' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        {/* Holds ad requests until the visitor accepts cookies (see ConsentBanner). */}
        <script dangerouslySetInnerHTML={{ __html: '(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1' }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
