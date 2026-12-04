import { headers } from 'next/headers';
import { one } from './db';

export async function clientIp() {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || 'local';
}
export async function allow(key: string, max: number, windowSeconds: number) {
  const row = await one<{ count: number }>(
    `insert into rate_limits (key,count,reset_at) values ($1,1, now() + make_interval(secs => $2))
     on conflict (key) do update set
       count = case when rate_limits.reset_at < now() then 1 else rate_limits.count + 1 end,
       reset_at = case when rate_limits.reset_at < now() then now() + make_interval(secs => $2) else rate_limits.reset_at end
     returning count`, [key, windowSeconds]);
  return row!.count <= max;
}
