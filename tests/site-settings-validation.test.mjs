import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { safeSitePath, safeContactEmail, safeContactPhone, safeXProfile } from '../lib/site-settings-validation.js';

test('allows only local website paths for homepage buttons', () => {
  for (const path of ['', '/', '/about', '/get-involved#contact']) assert.equal(safeSitePath(path), true);
  for (const path of ['https://evil.test', '//evil.test', '/\\evil.test', 'javascript:alert(1)', '/hello?x=y']) assert.equal(safeSitePath(path), false);
});
test('validates public contact details and rejects link injection', () => {
  assert.equal(safeContactEmail('livingwaters352@gmail.com'), true);
  assert.equal(safeContactEmail('a@example.com?bcc=x'), false);
  assert.equal(safeContactPhone('+234 814 352 9665'), true);
  assert.equal(safeContactPhone('+2348143529665;ext=1'), false);
  assert.equal(safeXProfile('https://x.com/LWIglobal'), true);
  for (const url of ['http://x.com/LWIglobal', 'https://x.com.evil.test/LWIglobal', 'https://user@x.com/LWIglobal', 'https://x.com/LWIglobal?redirect=evil']) assert.equal(safeXProfile(url), false);
});
