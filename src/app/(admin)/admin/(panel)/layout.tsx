import { Suspense } from 'react';
import Sidebar from '@/components/admin/Sidebar';
import { Toast } from '@/components/admin/Forms';
import Pending from '@/components/admin/Pending';
import { can, requireUser } from '@/lib/auth';
import { getSettings } from '@/lib/settings';

type Item = [string, string, string];
export default async function Panel({ children }: { children: React.ReactNode }) {
  const [user, s] = await Promise.all([requireUser(), getSettings()]);
  const only = (ok: boolean, items: Item[]) => (ok ? items : []);
  const content = can(user.role, 'content'), owner = user.role === 'owner';
  const groups = [
    { title: '', items: [['Dashboard', '/admin/dashboard/', 'home']] as Item[] },
    { title: 'Content', items: only(content, [['Tools', '/admin/tools/', 'sliders'], ['Guides / Blog', '/admin/guides/', 'book'], ['Categories', '/admin/categories/', 'folder'], ['Media', '/admin/media/', 'image']]) },
    { title: 'Growth', items: [['SEO manager', '/admin/seo/', 'search'], ['Redirects', '/admin/redirects/', 'link'], ...only(owner, [['Ads manager', '/admin/ads/', 'megaphone']])] as Item[] },
    { title: 'System', items: [...only(content, [['Messages', '/admin/messages/', 'mail']]), ...only(owner, [['Users and roles', '/admin/users/', 'users'], ['Site members', '/admin/members/', 'users'], ['Settings', '/admin/settings/', 'sliders'], ['Audit log', '/admin/audit/', 'shield']])] },
  ].filter((g) => g.items.length);
  return (
    <div className="admin">
      <Sidebar siteName={s.site_name} groups={groups} />
      <main id="main" style={{ minWidth: 0 }}>{children}</main>
      <Suspense><Toast /></Suspense>
      <Suspense><Pending /></Suspense>
    </div>
  );
}
