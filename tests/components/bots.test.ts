import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isBot, isRealVisit } from '../../src/lib/bots';

test('phones and browsers count as real visitors', () => {
  assert.equal(isBot('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'), false);
  assert.equal(isBot('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'), false);
});

test('robots and link previews are not counted', () => {
  for (const ua of ['Googlebot/2.1', 'facebookexternalhit/1.1', 'WhatsApp/2.23.20', 'TelegramBot (like TwitterBot)', 'curl/8.5.0', '', null]) assert.equal(isBot(ua), true, String(ua));
});

test('prefetch requests are not counted', () => {
  const h = new Headers({ 'user-agent': 'Mozilla/5.0 Chrome/131.0', 'sec-purpose': 'prefetch' });
  assert.equal(isRealVisit(h), false);
  assert.equal(isRealVisit(new Headers({ 'user-agent': 'Mozilla/5.0 Chrome/131.0' })), true);
});
