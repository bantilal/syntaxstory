import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanLayout, defaultLayout, makeBlock, readLayout, LIMITS, type Block } from '../../src/lib/page-blocks';
import { cleanProfile } from '../../src/lib/link-hub-core';

const ids = ['l0', 'l1'];
const png = 'data:image/png;base64,iVBORw0KGgo=';

test('default layout has name, links and actions', () => {
  assert.deepEqual(defaultLayout().blocks.map((b) => b.type), ['profile', 'links', 'actions']);
});
test('unknown blocks and bad colours are dropped', () => {
  const r = cleanLayout({ style: { bg: 'red', accent: '#12ab34' }, blocks: [{ type: 'script', text: 'x' }, { ...makeBlock('heading'), bg: 'javascript:1' }] }, ids);
  assert.ok('value' in r);
  if ('value' in r) {
    assert.equal(r.value.style.bg, '');
    assert.equal(r.value.style.accent, '#12ab34');
    assert.equal(r.value.blocks.length, 1);
    assert.equal(r.value.blocks[0].bg, undefined);
  }
});
test('link blocks must point at a real link', () => {
  const r = cleanLayout({ blocks: [{ type: 'link', ref: 'l1' }, { type: 'link', ref: 'l9' }] }, ids);
  assert.ok('value' in r && r.value.blocks.length === 1);
});
test('button addresses must be web addresses', () => {
  const r = cleanLayout({ blocks: [{ type: 'button', label: 'Shop', url: 'javascript:alert(1)' }, { type: 'button', label: 'Shop', url: 'myshop.in/menu' }] }, ids);
  assert.ok('error' in r); // a bad address is reported, not dropped silently
  const ok = cleanLayout({ blocks: [{ type: 'button', label: 'Menu', url: '' }, { type: 'button', label: 'Shop', url: 'myshop.in/menu' }] }, ids);
  assert.ok('value' in ok && ok.value.blocks.length === 2 && (ok.value.blocks[1] as Extract<Block, { type: 'button' }>).url === 'myshop.in/menu');
});
test('pictures must be small data images', () => {
  assert.ok('value' in cleanLayout({ blocks: [{ type: 'image', src: png, alt: 'x', shape: 'wide' }] }, ids));
  assert.ok('error' in cleanLayout({ blocks: [{ type: 'image', src: 'https://evil.example/a.png' }] }, ids));
  assert.ok('error' in cleanLayout({ blocks: [{ type: 'image', src: 'data:image/svg+xml;base64,PHN2Zz4=' }] }, ids));
  assert.ok('error' in cleanLayout({ blocks: [{ type: 'image', src: 'data:image/png;base64,' + 'A'.repeat(LIMITS.imageChars) }] }, ids));
});
test('columns hold blocks, but only one level deep', () => {
  const r = cleanLayout({ blocks: [{ type: 'columns', cols: 2, items: [[{ type: 'text', text: 'a' }, { type: 'columns', cols: 2, items: [[], []] }], [{ type: 'heading', text: 'b' }]] }] }, ids);
  assert.ok('value' in r);
  if ('value' in r) { const c = r.value.blocks[0] as Extract<Block, { type: 'columns' }>; assert.equal(c.items[0].length, 1); assert.equal(c.items[1].length, 1); }
});
test('too many blocks are cut off', () => {
  const r = cleanLayout({ blocks: Array.from({ length: 80 }, () => ({ type: 'divider' })) }, ids);
  assert.ok('value' in r && r.value.blocks.length === LIMITS.blocks);
});
test('a broken stored layout gives the default page', () => {
  assert.equal(readLayout('not json', ids).blocks[0].type, 'profile');
  assert.equal(readLayout('', ids).blocks.length, 3);
});
test('a profile keeps its layout and allows up to 30 links', () => {
  const links = Array.from({ length: 30 }, (_, i) => ({ id: `l${i}`, kind: 'website', value: `site${i}.com` }));
  const r = cleanProfile({ slug: 'ravi-shop', name: 'Ravi', links, layout: { blocks: [{ type: 'heading', text: 'Hi' }] } });
  assert.ok('value' in r);
  if ('value' in r) { assert.equal(r.value.links.length, 30); assert.equal(r.value.layout.blocks[0].type, 'heading'); }
});
