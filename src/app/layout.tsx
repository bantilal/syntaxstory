import type { Metadata, Viewport } from 'next';
import '@/styles/index.css';
import { SITE_URL } from '@/lib/seo';

// Pages are rendered on the server per request, so admin changes are live at once.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: '/icons/icon.svg' },
  applicationName: 'QuickToolBox by NumSkillz',
  authors: [{ name: 'NumSkillz', url: 'https://numskillz.in' }],
  creator: 'NumSkillz',
  publisher: 'NumSkillz',
  verification: { google: 'Mrw0SR2L5IWjjqw2H4k_iHUx3o-UKhkyAJhrm5G8D44' },
  keywords: ['QuickToolBox', 'QuickToolBox by NumSkillz', 'NumSkillz', 'numskillz.in', 'free online tools', 'QR code generator', 'QR code designer', 'link in bio page', 'PDF to JPG', 'image to PDF', 'image converter', 'currency converter', 'EMI calculator', 'SIP calculator', 'GST calculator', 'online calculators India'],
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#D5E3F4' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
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
