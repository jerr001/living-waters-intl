import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { eventCalendar } from '../lib/calendar.js';

test('calendar uses UTC times and escapes event text without creating new properties', () => {
  const result = eventCalendar({id:'123', starts_at:'2026-01-01T10:00:00Z', ends_at:'2026-01-01T12:00:00Z', title:'Prayer, praise; worship', description:'Welcome\nBEGIN:VEVENT', venue:'Lagos\\Nigeria'}, new Date('2025-12-01T00:00:00Z'));
  assert.match(result, /DTSTART:20260101T100000Z/);
  assert.match(result, /DTEND:20260101T120000Z/);
  assert.ok(result.includes('SUMMARY:Prayer\\, praise\\; worship'));
  assert.ok(result.includes('DESCRIPTION:Welcome\\nBEGIN:VEVENT'));
  assert.ok(result.includes('LOCATION:Lagos\\\\Nigeria'));
  assert.equal(result.match(/\r\nBEGIN:VEVENT\r\n/g)?.length, 1);
});

test('calendar folds long multibyte lines within 75 octets', () => {
  const result = eventCalendar({id:'123', starts_at:'2026-01-01T10:00:00Z', ends_at:'2026-01-01T12:00:00Z', title:'é'.repeat(100), description:'', venue:''});
  for (const line of result.split('\r\n')) assert.ok(Buffer.byteLength(line, 'utf8') <= 75);
});
