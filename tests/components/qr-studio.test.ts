import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanDesign, cleanPos, DEFAULT_DESIGN, SCREEN, TEMPLATES } from '../../src/lib/link-hub-core';
import { cleanEntry } from '../../src/lib/qr-history';

test('moved parts are kept, unknown parts and bad numbers are dropped', () => {
  const pos = cleanPos({ qr: { x: 0.1, y: -0.2, s: 1.5 }, headline: { x: 5, y: 'a', s: 9 }, hacker: { x: 1, y: 1, s: 1 } });
  assert.deepEqual(pos.qr, { x: 0.1, y: -0.2, s: 1.5 });
  assert.deepEqual(pos.headline, { x: 0.9, y: 0, s: 3 });
  assert.equal('hacker' in pos, false);
});

test('the QR never gets smaller than 60 percent, so it always scans', () => {
  assert.equal(cleanPos({ qr: { x: 0, y: 0, s: 0.1 } }).qr!.s, 0.6);
});

test('picture framing and full background are cleaned', () => {
  const d = cleanDesign({ photo: { x: 3, y: -3, z: 9 }, photoBg: true, shade: 2 });
  assert.deepEqual(d.photo, { x: 1, y: -1, z: 4 });
  assert.equal(d.photoBg, true);
  assert.equal(d.shade, 0.9);
  assert.equal(cleanDesign({ photoBg: 'yes' }).photoBg, false);
  assert.deepEqual(cleanDesign({}).pos, {});
  assert.equal(cleanDesign({}).shade, DEFAULT_DESIGN.shade);
});

test('phone and social sizes exist and are in pixels', () => {
  for (const k of ['insta', 'story', 'fbpost']) { assert.ok(TEMPLATES[k]); assert.ok(SCREEN.has(k)); }
  assert.equal(cleanDesign({ template: 'story' }).template, 'story');
  assert.equal(cleanDesign({ template: 'nope' }).template, DEFAULT_DESIGN.template);
});

test('history entries: only known kinds, text is trimmed, posters keep a clean design', () => {
  assert.equal(cleanEntry({ kind: 'virus' }), null);
  assert.equal(cleanEntry(null), null);
  const e = cleanEntry({ kind: 'poster', title: ` ${'x'.repeat(300)} `, target: 'https://a.in/', template: 'a4', format: 'pdf', design: { photoBg: true } })!;
  assert.equal(e.title.length, 120);
  assert.equal((e.design as { photoBg: boolean }).photoBg, true);
  assert.equal(cleanEntry({ kind: 'qr', target: 'https://a.in/' })!.design, undefined);
});

import { LAYOUTS, READY } from '../../src/lib/link-hub-core';
import { PAGE_DESIGNS, cleanLayout } from '../../src/lib/page-blocks';

test('new card designs have their own text boxes and every ready design uses a real layout', () => {
  assert.ok(LAYOUTS.business.fields.includes('website'));
  assert.ok(LAYOUTS.business.fields.includes('features'));
  assert.ok(!LAYOUTS.classic.fields.includes('website'));
  for (const r of READY) assert.ok(LAYOUTS[r.d.layout!], r.name);
  const d = cleanDesign({ tagline: 'Learn', website: 'numskillz.in', phone: '+91 1', features: 'A | B | C', layout: 'business' });
  assert.equal(d.layout, 'business'); assert.equal(d.features, 'A | B | C'); assert.equal(d.website, 'numskillz.in');
});

test('every ready-made link page design passes the page checks unchanged', () => {
  for (const x of PAGE_DESIGNS) {
    const made = x.make(), r = cleanLayout(JSON.parse(JSON.stringify(made)), []);
    assert.ok('value' in r, x.name); const back = (r as { value: typeof made }).value;
    assert.equal(back.blocks.length, made.blocks.length, x.name);
    assert.equal(back.style.bg, made.style.bg, x.name);
  }
});
