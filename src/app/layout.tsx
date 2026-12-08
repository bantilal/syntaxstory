import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import '@/styles/index.css';
import { SITE_URL } from '@/lib/seo';

// Design v2 fonts, same as NumSkillz: self-hosted by Next, no request to Google from the visitor.
const head = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--qtb-head', display: 'swap' });
const body = Inter({ subsets: ['latin'], variable: '--qtb-body', display: 'swap' });

// Pages are rendered on the server per request, so admin changes are live at once.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: '/icons/icon.svg' },
  applicationName: 'QuickToolBox by NumSkillz',
  authors: [{ name: 'NumSkillz', url: 'https://numskillz.in' }],
  creator: 'NumSkillz',
  publisher: 'NumSkillz',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f6f6fb' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${head.variable} ${body.variable}`} suppressHydrationWarning>
      <head suppressHydrationWarning>
        {/* Holds ad requests until the visitor accepts cookies (see ConsentBanner). */}
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1' }} />
        {/* Applies the saved light or dark choice before the page paints, so there is no flash. */}
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('qtb-theme');if(!t&&matchMedia('(prefers-color-scheme: dark)').matches)t='dark';if(t==='dark')document.documentElement.setAttribute('data-theme','dark')}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
