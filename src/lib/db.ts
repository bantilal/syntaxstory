// One query function for both real PostgreSQL (DATABASE_URL) and embedded PGlite (local dev).
import { SCHEMA } from '../collections/schema';
import { seed } from '../collections/seed';

export type Query = <T = any>(text: string, params?: unknown[]) => Promise<T[]>;

const g = globalThis as unknown as { __db?: Promise<Query> };

async function connect(): Promise<Query> {
  let query: Query;
  let exec: (sql: string) => Promise<unknown>;
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg');
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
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
  await exec(SCHEMA);
  await seed(query);
  return query;
}

export const q: Query = async (text, params) => {
  g.__db ??= connect().catch((e) => { g.__db = undefined; throw e; });
  return (await g.__db)(text, params);
};
export async function one<T = any>(text: string, params?: unknown[]): Promise<T | undefined> {
  return (await q<T>(text, params))[0];
}
