import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emi, schedule } from '../../src/tools/emi/calc';
import { sip } from '../../src/tools/sip/calc';
import { gst } from '../../src/tools/gst/calc';
import { fd } from '../../src/tools/fd/calc';
import { age } from '../../src/tools/age/calc';
import { percentage } from '../../src/tools/percentage/calc';
import { count } from '../../src/tools/word-counter/calc';

const near = (a: number, b: number, tol = 1) => assert.ok(Math.abs(a - b) <= tol, `${a} is not near ${b}`);

test('EMI', () => {
  near(emi(500000, 8.5, 60), 10258);
  near(emi(100000, 12, 12), 8884.88, 0.01);
  assert.equal(emi(1200, 0, 12), 100);
  assert.equal(emi(0, 8, 12), 0);
  near(schedule(500000, 8.5, 60).at(-1)!.balance, 0, 0.01);
});
test('SIP', () => {
  near(sip(5000, 12, 10).value, 1161695);
  assert.equal(sip(1000, 0, 2).value, 24000);
  assert.equal(sip(1000, 0, 2, 10).invested, 25200);
});
test('GST', () => {
  assert.equal(gst(1000, 18, 'add').total, 1180);
  near(gst(1180, 18, 'remove').net, 1000, 0.001);
  assert.equal(gst(1000, 18, 'add').cgst, 90);
});
test('FD', () => near(fd(100000, 7, 3, 4).maturity, 123144));
test('age', () => {
  assert.deepEqual([age('2000-01-15', '2026-12-04')!.years, age('2000-01-15', '2026-12-04')!.months, age('2000-01-15', '2026-12-04')!.days], [26, 10, 19]);
  assert.equal(age('2000-01-31', '2000-03-01')!.months, 1);
  assert.equal(age('2000-01-31', '2000-03-01')!.days, 1);
  assert.equal(age('2000-02-29', '2025-03-01')!.nextBirthdayIn, 0);
  assert.equal(age('2030-01-01', '2026-01-01'), null);
});
test('percentage', () => {
  assert.equal(percentage(10, 200, 'of')!.value, 20);
  assert.equal(percentage(50, 200, 'is')!.value, 25);
  assert.equal(percentage(100, 150, 'change')!.value, 50);
  assert.equal(percentage(1, 0, 'is'), null);
});
test('word count', () => {
  const c = count("Hello world. It's a test!");
  assert.deepEqual([c.words, c.sentences], [5, 2]);
  assert.equal(count('').words, 0);
});
