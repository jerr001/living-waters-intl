import { test } from 'node:test';
import assert from 'node:assert/strict';
import dates from '../lib/dates.js';
const { parseUtcDateTime } = dates;

test('datetime-local inputs are interpreted as UTC', () => {
  assert.equal(parseUtcDateTime('2026-12-25T12:30'), '2026-12-25T12:30:00.000Z');
  assert.equal(parseUtcDateTime('2024-02-29T00:00'), '2024-02-29T00:00:00.000Z');
});

test('invalid, impossible, or timezone-bearing values are rejected', () => {
  for (const input of ['', '2025-02-29T10:00', '2026-04-31T10:00', '2026-01-01T25:00', '0000-01-01T12:00', '2026-12-25T12:30Z', 'not a date']) {
    assert.equal(parseUtcDateTime(input), null, input);
  }
});
