// Owner-only JSON export. Passwords, 2-step secrets and sessions are left out.
import { audit, can, currentSession } from '@/lib/auth';
import { q } from '@/lib/db';

export async function GET() {
  const user = await currentSession();
  if (!user?.verified || !can(user.role, 'settings')) return new Response('Not allowed', { status: 403 });
  const out: Record<string, unknown> = {};
  for (const t of ['categories', 'tools', 'faqs', 'posts', 'presets', 'ad_slots', 'redirects', 'media', 'messages', 'site_settings']) out[t] = await q(`select * from ${t}`);
  await audit(user.id, 'settings', 'Downloaded backup');
  return new Response(JSON.stringify(out, null, 1), { headers: { 'content-type': 'application/json', 'content-disposition': `attachment; filename="backup-${new Date().toISOString().slice(0, 10)}.json"`, 'cache-control': 'no-store' } });
}
