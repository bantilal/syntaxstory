import '@/styles/admin.css';
import { getSettings } from '@/lib/settings';

export const metadata = { title: 'Admin', robots: { index: false, follow: false } };
export default async function AdminRoot({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return <div data-theme={s.admin_dark === '1' ? 'dark' : undefined} style={{ minHeight: '100vh' }}>{children}</div>;
}
