import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codeEmail, pageReadyEmail, welcomeEmail } from '../../src/lib/mail-template';

const SITE = 'https://example.test';

test('code email has one unbroken code and a copy button that keeps the code after "#"', () => {
  const m = codeEmail('482913', 'Ravi Kumar', 'QTB', SITE);
  assert.match(m.html, />482913</);
  assert.ok(m.html.includes(`${SITE}/code/#482913`));
  assert.ok(!m.html.includes('?code='));
  assert.ok(m.text.includes('482913'));
});

test('welcome email greets by first name and links to the account', () => {
  const m = welcomeEmail('Ravi Kumar', 'QTB', SITE);
  assert.equal(m.subject, 'Welcome to QTB, Ravi');
  assert.ok(m.html.includes(`${SITE}/account/`));
});

test('page email escapes what the member typed and keeps the subject on one line', () => {
  const m = pageReadyEmail('<b>x</b>', 'Shop <script>\r\nBcc: a', 'my-shop', 'QTB', SITE);
  assert.ok(!m.html.includes('<script>') && !m.html.includes('<b>x</b>'));
  assert.ok(!/[\r\n]/.test(m.subject));
  assert.ok(m.html.includes(`${SITE}/u/my-shop/`));
});
