import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPayload } from '../../src/tools/qr/payload';

test('url gets a scheme and bad input is rejected', () => {
  assert.deepEqual(buildPayload('url', { url: 'example.com/a' }), { text: 'https://example.com/a' });
  assert.ok('error' in buildPayload('url', { url: 'hello' }));
});
test('whatsapp keeps digits and encodes the message', () => {
  assert.deepEqual(buildPayload('whatsapp', { phone: '+91 98765-43210', message: 'Hi there' }), { text: 'https://wa.me/919876543210?text=Hi%20there' });
});
test('wifi escapes special characters', () => {
  assert.deepEqual(buildPayload('wifi', { ssid: 'My;Net', password: 'a:b', security: 'WPA', hidden: 'no' }), { text: 'WIFI:T:WPA;S:My\\;Net;P:a\\:b;H:false;;' });
});
test('upi needs a valid id and formats the amount', () => {
  assert.deepEqual(buildPayload('upi', { vpa: 'ram@okbank', name: 'Ram', amount: '10' }), { text: 'upi://pay?pa=ram%40okbank&pn=Ram&am=10.00&cu=INR' });
  assert.ok('error' in buildPayload('upi', { vpa: 'nope', name: 'Ram' }));
});
test('vcard and location', () => {
  const v = buildPayload('vcard', { name: 'A B', phone: '9876543210' }) as { text: string };
  assert.match(v.text, /BEGIN:VCARD[\s\S]*TEL;TYPE=CELL:9876543210[\s\S]*END:VCARD/);
  assert.deepEqual(buildPayload('location', { lat: '28.6', lng: '77.2' }), { text: 'geo:28.6,77.2' });
  assert.ok('error' in buildPayload('location', { lat: '99', lng: '0' }));
});
