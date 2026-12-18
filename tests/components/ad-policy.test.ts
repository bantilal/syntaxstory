import test from 'node:test';
import assert from 'node:assert/strict';
import { adAllowed, wordCount } from '../../src/lib/ad-policy';

test('no ads on lists, search, account, link pages, footer, page tops or sidebars', () => {
  for (const p of ['footer', 'search-results', 'account-bottom', 'linkpage-bottom', 'hub-top', 'hub-bottom', 'blog-list', 'home-top', 'home-bottom', 'tool-top', 'tool-sidebar', 'guide-top']) assert.equal(adAllowed(p, 5000), false, p);
});
test('tool ads need 300 words, article ads need 500 words', () => {
  assert.equal(adAllowed('tool-middle', 220), false);
  assert.equal(adAllowed('tool-middle', 320), true);
  assert.equal(adAllowed('guide-inline', 450), false);
  assert.equal(adAllowed('guide-bottom', 800), true);
});
test('wordCount', () => { assert.equal(wordCount('  one two\nthree '), 3); assert.equal(wordCount(''), 0); });
