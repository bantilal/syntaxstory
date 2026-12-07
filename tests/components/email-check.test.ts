import test from 'node:test';
import assert from 'node:assert/strict';
import { emailKey, emailSyntaxOk, isDisposable } from '../../src/lib/email-check';

test('gmail dots, plus tags and googlemail match one key', () => {
  assert.equal(emailKey('Ram.Kumar+shop@Gmail.com'), 'ramkumar@gmail.com');
  assert.equal(emailKey('ramkumar@googlemail.com'), 'ramkumar@gmail.com');
  assert.equal(emailKey('a.b+x@work.in'), 'a.b@work.in');
});
test('disposable and malformed addresses are rejected', () => {
  assert.ok(isDisposable('x@mailinator.com')); assert.ok(isDisposable('x@sub.yopmail.com')); assert.ok(!isDisposable('x@gmail.com'));
  assert.ok(!emailSyntaxOk('nope')); assert.ok(!emailSyntaxOk('a@b')); assert.ok(emailSyntaxOk('a@b.co'));
});
