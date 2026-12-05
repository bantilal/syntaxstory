import test from 'node:test';
import assert from 'node:assert/strict';
import { adsClient, adsTxtLine } from '../../src/lib/ads';

const snippet = '<script async src="https://x/adsbygoogle.js?client=ca-pub-1111111111111111" crossorigin="anonymous"></script>';

test('publisher id: environment, then snippet, then admin', () => {
  assert.equal(adsClient('', undefined, snippet), 'ca-pub-1111111111111111');
  assert.equal(adsClient('', 'ca-pub-2222222222222222', snippet), 'ca-pub-2222222222222222');
  assert.equal(adsClient('ca-pub-3333333333333333', '', ''), 'ca-pub-3333333333333333');
  assert.equal(adsClient('', 'off', snippet), '');
  assert.equal(adsTxtLine('ca-pub-1111111111111111'), 'google.com, pub-1111111111111111, DIRECT, f08c47fec0942fa0');
});
