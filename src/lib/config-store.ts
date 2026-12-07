// Admin-managed configuration (email provider, keys, SMTP). Secret values are encrypted with
// AES-256-GCM before they are saved, so a database dump does not reveal them.
// The encryption key comes from CONFIG_SECRET, or SETUP_TOKEN when that is not set. Keep it stable:
// if it changes, saved secrets can no longer be read and must be entered again in Admin.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { q } from './db';
import { memo, bust } from './cache';

const key = () => createHash('sha256').update(process.env.CONFIG_SECRET || process.env.SETUP_TOKEN || 'quicktoolbox-local-config').digest();

export function seal(plain: string) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
  return `v1:${iv.toString('base64')}:${c.getAuthTag().toString('base64')}:${body.toString('base64')}`;
}
export function open(sealed: string): string | null {
  const [v, iv, tag, body] = sealed.split(':');
  if (v !== 'v1' || !iv || !tag || !body) return null;
  try {
    const d = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'));
    d.setAuthTag(Buffer.from(tag, 'base64'));
    return Buffer.concat([d.update(Buffer.from(body, 'base64')), d.final()]).toString('utf8');
  } catch { return null; }
}

export type ConfigEntry = { value: string; secret: boolean; unreadable?: boolean };
/** All saved config, with secrets decrypted. Cached; saves clear the cache. */
export const getConfig = (): Promise<Record<string, ConfigEntry>> => memo('app-config', async () => {
  const rows = await q<{ key: string; value: string; secret: boolean }>('select key, value, secret from app_config');
  return Object.fromEntries(rows.map((r) => {
    if (!r.secret || !r.value) return [r.key, { value: r.value, secret: r.secret }];
    const plain = open(r.value);
    return [r.key, plain === null ? { value: '', secret: true, unreadable: true } : { value: plain, secret: true }];
  }));
});
export const configValue = async (k: string) => (await getConfig())[k]?.value ?? '';

export async function setConfig(k: string, value: string, secret = false) {
  const stored = secret && value ? seal(value) : value;
  await q('insert into app_config (key,value,secret,updated_at) values ($1,$2,$3,now()) on conflict (key) do update set value=$2, secret=$3, updated_at=now()', [k, stored, secret]);
  bust();
}
