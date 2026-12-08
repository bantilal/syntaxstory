import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clickEvent } from '../../src/lib/track';

test('button labels map to events', () => {
  assert.equal(clickEvent('Download PNG', true), 'download');
  assert.equal(clickEvent('Schedule CSV', true), 'download');
  assert.equal(clickEvent('Copy', true), 'copy_result');
  assert.equal(clickEvent('Compress', true), 'tool_complete');
  assert.equal(clickEvent('Generate QR code', true), 'tool_complete');
});
test('outside a tool only downloads and copies count', () => {
  assert.equal(clickEvent('Create my page', false), null);
  assert.equal(clickEvent('Reset', true), null);
});
