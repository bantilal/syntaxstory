import { test } from 'node:test';
import assert from 'node:assert/strict';
import { find, matchScore, distance } from '../../src/lib/find';

const tools = ['EMI calculator', 'Merge PDF', 'Compress image', 'PDF to JPG', 'Photo and signature resizer', 'QR code generator'];
test('exact words match best', () => assert.equal(find(tools, 'pdf jpg', (t) => t)[0], 'PDF to JPG'));
test('one typing mistake still matches', () => {
  assert.ok(find(tools, 'pfd', (t) => t).includes('Merge PDF'));
  assert.ok(find(tools, 'calculater', (t) => t).includes('EMI calculator'));
  assert.ok(find(tools, 'compres', (t) => t).includes('Compress image'));
});
test('other common words match', () => {
  assert.ok(find(tools, 'photo compress', (t) => t).includes('Compress image'));
  assert.ok(find(tools, 'loan', (t) => t).includes('EMI calculator'));
});
test('unrelated words do not match', () => {
  assert.equal(matchScore('weather', 'EMI calculator'), 0);
  assert.deepEqual(find(tools, 'zzz', (t) => t), []);
});
test('distance', () => { assert.equal(distance('pdf', 'pfd'), 1); assert.equal(distance('image', 'imgae', 2), 1); assert.equal(distance('qr', 'qr'), 0); });
