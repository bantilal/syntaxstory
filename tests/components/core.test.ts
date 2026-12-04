import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markdown } from '../../src/lib/markdown';
import { hashPassword, verifyPassword, totp } from '../../src/lib/security';
import { merge, pageCount } from '../../src/tools/pdf-merge/merge';
import { PDFDocument } from 'pdf-lib';

test('markdown escapes HTML and blocks script URLs', () => {
  assert.ok(!markdown('<script>alert(1)</script>').includes('<script>'));
  assert.ok(!markdown('[x](javascript:alert(1))').includes('javascript:'));
  assert.match(markdown('## Hi there\n- a'), /<h2 id="hi-there">Hi there<\/h2>\n<ul><li>a<\/li><\/ul>/);
});
test('password hashing', () => {
  const h = hashPassword('correct horse');
  assert.ok(verifyPassword('correct horse', h));
  assert.ok(!verifyPassword('wrong', h));
});
test('TOTP matches RFC 6238 vector', () => assert.equal(totp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', 59000, 8), '94287082'));
test('PDF merge keeps all pages', async () => {
  const make = async (n: number) => { const d = await PDFDocument.create(); for (let i = 0; i < n; i++) d.addPage(); return (await d.save()).buffer as ArrayBuffer; };
  const out = await merge([await make(2), await make(3)]);
  assert.equal(await pageCount(out.buffer as ArrayBuffer), 5);
});
