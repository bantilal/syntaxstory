// Cleans DATABASE_URL as pasted into a hosting panel and names common mistakes.
// Reasons are short codes: they never contain the address or password.
export function databaseUrl(raw: string | undefined): string {
  return (raw || '').trim().replace(/^DATABASE_URL\s*=\s*/, '').replace(/^(["'])(.*)\1$/, '$2').trim();
}

export function urlProblem(url: string, production: boolean): string {
  if (!url) return production ? 'DATABASE_URL_MISSING' : '';
  if (/YOUR-[A-Z-]*PASSWORD|PASTE-/i.test(url)) return 'DATABASE_URL_HAS_PLACEHOLDER';
  let u: URL;
  try { u = new URL(url); } catch { return 'DATABASE_URL_NOT_A_URL'; }
  if (!/^postgres(ql)?:$/.test(u.protocol)) return 'DATABASE_URL_NOT_POSTGRES';
  // Supabase's direct host is IPv6 only; most hosts (Netlify, Render) cannot reach it.
  if (production && /^db\..+\.supabase\.co$/.test(u.hostname)) return 'DATABASE_URL_IS_DIRECT_USE_POOLER';
  return '';
}
