import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { safeCheckoutUrl } from '../lib/checkout-url.js';
test('accepts optional HTTPS marketplace links', () => {
 assert.equal(safeCheckoutUrl(''), true);
 assert.equal(safeCheckoutUrl('https://www.amazon.com/dp/example'), true);
 assert.equal(safeCheckoutUrl('https://selar.co/example'), true);
});
test('rejects unsafe or malformed checkout links', () => {
 for (const url of ['http://example.com', 'javascript:alert(1)', 'https://user:password@example.com', '//example.com', 'https://' + 'a'.repeat(2001)]) assert.equal(safeCheckoutUrl(url), false);
});
