import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanProfile, linkHref } from '../../src/lib/link-hub-core';

test('link addresses are built from short values', () => {
  assert.equal(linkHref('whatsapp', '+91 98765 43210'), 'https://wa.me/919876543210');
  assert.equal(linkHref('instagram', '@ravi.p'), 'https://instagram.com/ravi.p');
  assert.equal(linkHref('instagram', 'https://www.instagram.com/ravi.p/'), 'https://instagram.com/ravi.p');
});
test('script and bad links are rejected', () => {
  assert.equal(linkHref('website', 'javascript:alert(1)'), null);
  assert.equal(linkHref('email', 'nope'), null);
  assert.equal(linkHref('instagram', 'a b<script>'), null);
});
test('profile rules', () => {
  assert.ok('error' in cleanProfile({ slug: 'admin', name: 'A', links: [{ kind: 'phone', value: '9876543210' }] }));
  assert.ok('error' in cleanProfile({ slug: 'ok-name', name: 'A', links: [] }));
  assert.ok('value' in cleanProfile({ slug: 'ok-name', name: 'A', links: [{ kind: 'phone', value: '9876543210' }] }));
});
import { cleanDesign, DEFAULT_DESIGN, LAYOUTS } from '../../src/lib/link-hub-core';
test('design keeps valid layout, font and text, and falls back for bad values', () => {
  assert.equal(cleanDesign({ layout: 'frame', font: 'serif', cta: 'Scan me' }).layout, 'frame');
  assert.equal(cleanDesign({ layout: '<x>', font: 'comic' }).layout, DEFAULT_DESIGN.layout);
  assert.equal(cleanDesign({ font: 'comic' }).font, 'sans');
  assert.equal(cleanDesign({ cta: '' }).cta, '');
  assert.equal(cleanDesign({ cta: 'x'.repeat(99) }).cta.length, 40);
  assert.equal(cleanDesign({ template: 'tent' }).layout, 'classic'); // old saved designs still load
  assert.ok(Object.keys(LAYOUTS).length >= 5);
});
