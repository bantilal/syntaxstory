import test from 'node:test';
import assert from 'node:assert/strict';
import { appleHref, coordsOf, mapHref, mapUrl, parseLatLng, shortMapLink } from '../../src/lib/map-location';
import { cleanProfile, linkHref } from '../../src/lib/link-hub-core';
import { keepInside, nearestZone } from '../../src/lib/drag';

const spot = { lat: 28.6139, lng: 77.209 };

test('latitude and longitude typed by hand', () => {
  assert.deepEqual(parseLatLng('28.6139, 77.2090'), spot);
  assert.deepEqual(parseLatLng('28.6139 77.209'), spot);
  assert.equal(parseLatLng('95, 10'), null);
  assert.equal(parseLatLng('12, MG Road'), null);
});
test('coordinates are read from Google, Apple and OpenStreetMap links', () => {
  assert.deepEqual(coordsOf('https://www.google.com/maps/place/Shop/@28.1,77.1,17z/data=!3m1!8m2!3d28.6139!4d77.209'), spot); // the pin, not the screen centre
  assert.deepEqual(coordsOf('https://www.google.com/maps/@28.6139,77.209,15z'), spot);
  assert.deepEqual(coordsOf('https://maps.google.com/?q=28.6139,77.209'), spot);
  assert.deepEqual(coordsOf('https://maps.apple.com/?ll=28.6139,77.209&q=Shop'), spot);
  assert.deepEqual(coordsOf('https://www.openstreetmap.org/#map=17/28.6139/77.209'), spot);
});
test('only map services count as map links', () => {
  assert.ok(mapUrl('Ravi Store https://maps.app.goo.gl/AbC123'));
  assert.ok(shortMapLink('maps.app.goo.gl/AbC123'));
  assert.equal(mapUrl('https://evil.example/maps/@1,2'), null);
  assert.equal(mapUrl('https://google.com.evil.example/maps'), null);
  assert.equal(mapUrl('javascript:alert(1)'), null);
});
test('a location link opens the exact spot on every device', () => {
  assert.equal(linkHref('maps', '28.6139, 77.2090'), 'https://www.google.com/maps/search/?api=1&query=28.6139%2C77.209');
  assert.equal(linkHref('maps', 'https://maps.app.goo.gl/AbC123'), 'https://maps.app.goo.gl/AbC123');
  assert.match(linkHref('maps', 'Connaught Place Delhi')!, /query=Connaught%20Place%20Delhi$/);
  assert.equal(linkHref('maps', 'https://evil.example/x'), null);
  assert.match(mapHref('https://maps.apple.com/?ll=28.6139,77.209')!, /google\.com\/maps/); // Android and Windows
  assert.equal(appleHref('28.6139, 77.209', 'My shop'), 'https://maps.apple.com/?ll=28.6139,77.209&q=My%20shop');
  assert.equal(appleHref('https://maps.app.goo.gl/AbC123'), null);
});
test('a custom link needs a name and keeps it', () => {
  const base = { slug: 'ravi-shop', name: 'Ravi' };
  assert.ok('error' in cleanProfile({ ...base, links: [{ kind: 'custom', value: 'shop.in/menu' }] }));
  const r = cleanProfile({ ...base, links: [{ id: 'l0', kind: 'custom', value: 'shop.in/menu', label: 'Our menu' }] });
  assert.ok('value' in r && r.value.links[0].label === 'Our menu');
  assert.equal(linkHref('custom', 'javascript:alert(1)'), null);
});
test('a dragged part stops at the edge of the card', () => {
  assert.equal(keepInside(0.9, 0.5, 0.2), 0.3); // right edge
  assert.equal(keepInside(-0.9, 0.5, 0.2), -0.5); // left edge
  assert.equal(keepInside(0.1, 0.5, 0.2), 0.1);
  assert.equal(keepInside(0, -0.1, 1.2), 0); // bigger than the card: stays usable
});
test('a drop goes to the nearest zone even from outside the list', () => {
  const zones = [{ key: 'a', left: 0, top: 0, right: 100, bottom: 10 }, { key: 'b', left: 0, top: 200, right: 100, bottom: 210 }];
  assert.equal(nearestZone(zones, 500, 190), 'b');
  assert.equal(nearestZone(zones, -50, -50), 'a');
  assert.equal(nearestZone([], 0, 0), '');
});
