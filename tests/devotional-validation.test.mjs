import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { validId, validComment } from '../lib/devotional-validation.js';

test('accepts only UUID identifiers', () => {
  assert.equal(validId('600bd21b-f5e2-44bb-a624-683e2013a4ad'), true);
  for (const value of ['', 'x', '600bd21b-f5e2-44bb-a624-683e2013a4ad,other', null]) assert.equal(validId(value), false);
});
test('requires bounded non-empty comment text and names', () => {
  assert.equal(validComment('Grace', 'Thank you for this devotional.'), true);
  for (const [name, body] of [[' ', 'hello'], ['name', '  '], ['x'.repeat(81), 'hello'], ['name', 'x'.repeat(1001)], [null, 'hello']]) assert.equal(validComment(name, body), false);
});
