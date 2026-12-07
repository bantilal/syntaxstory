import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLACES, splitMiddle, isSize } from '../../src/lib/ad-places';

test('every spot maps to a page group', () => {
  for (const [, [label, group]] of Object.entries(PLACES)) { assert.ok(label); assert.ok(group); }
});
test('size check', () => { assert.ok(isSize('728x90')); assert.ok(!isSize('728')); assert.ok(!isSize('a x b')); });
test('splitMiddle splits between paragraphs and keeps the text whole', () => {
  const html = Array.from({ length: 8 }, (_, i) => `<p>Para ${i}</p>`).join('');
  const [a, b] = splitMiddle(html);
  assert.equal(a + b, html); assert.ok(a.endsWith('</p>')); assert.ok(b.startsWith('<p>'));
});
test('splitMiddle does not cut inside a list', () => {
  const html = '<p>1</p><p>2</p><ul><li><p>x</p></li><li><p>y</p></li></ul><p>3</p><p>4</p><p>5</p>';
  const [a, b] = splitMiddle(html);
  assert.equal(a + b, html);
  assert.equal((a.match(/<ul/g) || []).length, (a.match(/<\/ul>/g) || []).length);
});
test('short articles are not split', () => assert.deepEqual(splitMiddle('<p>a</p><p>b</p>'), ['<p>a</p><p>b</p>', '']));
