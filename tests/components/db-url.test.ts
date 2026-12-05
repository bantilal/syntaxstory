import test from 'node:test';
import assert from 'node:assert/strict';
import { databaseUrl, urlProblem } from '../../src/lib/db-url';

const good = 'postgresql://postgres.ref:pw@aws-0-x.pooler.supabase.com:6543/postgres';

test('pasted values are cleaned', () => {
  assert.equal(databaseUrl(` DATABASE_URL="${good}" `), good);
  assert.equal(databaseUrl(undefined), '');
});

test('common mistakes are named', () => {
  assert.equal(urlProblem(good, true), '');
  assert.equal(urlProblem('', true), 'DATABASE_URL_MISSING');
  assert.equal(urlProblem('', false), '');
  assert.equal(urlProblem('postgresql://postgres:[YOUR-DATABASE-PASSWORD]@db.ref.supabase.co/postgres', true), 'DATABASE_URL_HAS_PLACEHOLDER');
  assert.equal(urlProblem('postgresql://postgres:pw@db.ref.supabase.co:5432/postgres', true), 'DATABASE_URL_IS_DIRECT_USE_POOLER');
  assert.equal(urlProblem('host=db', true), 'DATABASE_URL_NOT_A_URL');
});
