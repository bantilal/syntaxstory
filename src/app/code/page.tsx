// Opened by the "Copy code" button in code emails. It sits outside the site layout on purpose,
// so no ads or analytics ever load on a page that shows a sign-in code.
import type { Metadata } from 'next';
import CopyCode from '@/components/site/CopyCode';

export const metadata: Metadata = { title: 'Copy your code | QuickToolBox', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default function CodePage() {
  return (
    <main className="copycode">
      <CopyCode />
    </main>
  );
}
