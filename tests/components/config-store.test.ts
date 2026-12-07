import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seal, open } from '../../src/lib/config-store';

test('secrets are encrypted and read back', () => {
  const s = seal('re_secret_key_123');
  assert.ok(!s.includes('re_secret'));
  assert.equal(open(s), 're_secret_key_123');
  assert.notEqual(seal('x'), seal('x'));
});
test('tampered or foreign values are rejected', () => {
  const s = seal('abc'), parts = s.split(':');
  parts[3] = Buffer.from('zzz').toString('base64');
  assert.equal(open(parts.join(':')), null);
  assert.equal(open('plain text'), null);
});
