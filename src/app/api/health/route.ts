import { q } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  try { await q('select 1'); return Response.json({ ok: true }); }
  catch (e) {
    // Only a short code (for example 28P01 = wrong password). The full error goes to the server log.
    console.error('Database health check failed', e);
    const reason = String((e as { code?: unknown }).code ?? 'UNKNOWN').replace(/[^A-Za-z0-9_]/g, '').slice(0, 60);
    return Response.json({ ok: false, reason }, { status: 503 });
  }
}
