// One query function for both real PostgreSQL (DATABASE_URL) and embedded PGlite (local dev).
import { SCHEMA } from '../collections/schema';
import { seed } from '../collections/seed';
import { ensureContent } from '../collections/content-pack';
import { ensureSeoPack } from '../collections/seo-pack';
import { databaseUrl, urlProblem } from './db-url';
import { createHash } from 'node:crypto';

// The schema runs only when it changed, so a cold start costs one query instead of the whole setup.
const SCHEMA_VERSION = createHash('sha256').update(SCHEMA).digest('hex').slice(0, 16);

export type Query = <T = any>(text: string, params?: unknown[]) => Promise<T[]>;

const g = globalThis as unknown as { __db?: Promise<Query> };

async function connect(): Promise<Query> {
  let query: Query;
  let exec: (sql: string) => Promise<unknown>;
  const url = databaseUrl(process.env.DATABASE_URL);
  // A live host (Netlify, Render) must have a real database: no silent fallback there.
  const hosted = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.RENDER || process.env.VERCEL);
  const problem = urlProblem(url, hosted);
  if (problem) throw Object.assign(new Error(`Database setup problem: ${problem}`), { code: problem });
  if (url) {
    const { default: pg } = await import('pg');
    const pool = new pg.Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 10000 });
    query = async (t, p) => (await pool.query(t, p as any[])).rows;
    exec = (sql) => pool.query(sql);
  } else {
    const { PGlite } = await import('@electric-sql/pglite');
    const { mkdirSync } = await import('node:fs');
    const dir = process.env.PGLITE_DIR || '.data/pg';
    mkdirSync(dir, { recursive: true });
    const lite = new PGlite(dir);
    await lite.waitReady;
    query = async (t, p) => (await lite.query(t, p as any[])).rows as any[];
    exec = (sql) => lite.exec(sql);
  }
  const current = await query("select 1 from site_settings where key='schema_version' and value=$1", [SCHEMA_VERSION]).catch(() => []);
  if (!current.length) {
    await exec(SCHEMA);
    await seed(query);
    await query("insert into site_settings (key,value) values ('schema_version',$1) on conflict (key) do update set value=excluded.value", [SCHEMA_VERSION]);
  }
  await ensureContent(query);
  await ensureSeoPack(query);
  return query;
}

export const q: Query = async (text, params) => {
  g.__db ??= connect().catch((e) => { g.__db = undefined; throw e; });
  return (await g.__db)(text, params);
};
export async function one<T = any>(text: string, params?: unknown[]): Promise<T | undefined> {
  return (await q<T>(text, params))[0];
}
