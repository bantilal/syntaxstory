import test from 'node:test';
import assert from 'node:assert/strict';
import { adsClient, adsTxtLine } from '../../src/lib/ads';

const snippet = '<script async src="https://x/adsbygoogle.js?client=ca-pub-1111111111111111" crossorigin="anonymous"></script>';

test('publisher id: admin, then environment, then snippet', () => {
  assert.equal(adsClient('ca-pub-4444444444444444', 'ca-pub-2222222222222222', snippet), 'ca-pub-4444444444444444');
  assert.equal(adsClient('', undefined, snippet), 'ca-pub-1111111111111111');
  assert.equal(adsClient('', 'ca-pub-2222222222222222', snippet), 'ca-pub-2222222222222222');
  assert.equal(adsClient('ca-pub-3333333333333333', '', ''), 'ca-pub-3333333333333333');
  assert.equal(adsClient('', 'off', snippet), '');
  assert.equal(adsTxtLine('ca-pub-1111111111111111'), 'google.com, pub-1111111111111111, DIRECT, f08c47fec0942fa0');
});
