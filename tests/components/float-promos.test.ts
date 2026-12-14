import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NUMSKILLZ_PROMO, parsePromos, stripItems } from '../../src/lib/float-promos';

test('adverts accept https and site pages only', () => {
  const r = parsePromos('Shop | https://shop.example/a\nBest EMI | /finance/emi-calculator/\nBad | javascript:alert(1)\nAlso bad | //evil.example\nno address');
  assert.deepEqual(r.promos.map((p) => p.href), ['https://shop.example/a', '/finance/emi-calculator/']);
  assert.equal(r.bad.length, 3);
});

test('the strip starts with NumSkillz and keeps every tool', () => {
  const tools = ['a', 'b', 'c'].map((x) => ({ label: x, href: `/${x}/` }));
  const items = stripItems(tools, 'Shop | https://shop.example');
  assert.equal(items[0].href, NUMSKILLZ_PROMO.href);
  assert.equal(items.filter((i) => !i.ad).length, 3);
  assert.equal(items.filter((i) => i.ad).length, 2);
});
