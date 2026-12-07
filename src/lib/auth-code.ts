// One-time 6 digit email codes for password reset and recovery email checks.
// Only a hash is stored. A code lasts 15 minutes, works once, and allows 5 wrong tries.
import { randomInt } from 'node:crypto';
import { q, one } from './db';
import { safeEqual, sha256 } from './security';

export type CodeKind = 'admin-reset' | 'admin-recovery' | 'member-reset';

export async function issueCode(kind: CodeKind, ref: string | number, extra = ''): Promise<string> {
  const code = String(randomInt(100000, 1000000));
  await q("insert into auth_codes (kind,ref,code_hash,extra,expires_at,tries) values ($1,$2,$3,$4, now() + interval '15 minutes', 0) on conflict (kind,ref) do update set code_hash=$3, extra=$4, expires_at=now() + interval '15 minutes', tries=0", [kind, String(ref), sha256(code), extra]);
  return code;
}

/** Checks a code. A right code is used up at once. */
export async function useCode(kind: CodeKind, ref: string | number, code: string): Promise<{ ok: true; extra: string } | { ok: false; error: string }> {
  const row = await one<{ code_hash: string; extra: string; expires_at: Date; tries: number }>('select code_hash, extra, expires_at, tries from auth_codes where kind=$1 and ref=$2', [kind, String(ref)]);
  if (!row || row.tries >= 5 || new Date(row.expires_at) < new Date()) return { ok: false, error: 'This code has expired. Ask for a new one.' };
  await q('update auth_codes set tries=tries+1 where kind=$1 and ref=$2', [kind, String(ref)]);
  if (!safeEqual(sha256(code.replace(/\s/g, '')), row.code_hash)) return { ok: false, error: 'That code is wrong.' };
  await q('delete from auth_codes where kind=$1 and ref=$2', [kind, String(ref)]);
  return { ok: true, extra: row.extra };
}
