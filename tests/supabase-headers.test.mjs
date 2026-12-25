import { test } from 'node:test';
import assert from 'node:assert/strict';
import headerModule from '../lib/supabase-headers.js';
const { supabaseHeaders } = headerModule;

test('publishable keys are sent as apikey, not as bearer credentials', () => {
  const headers = supabaseHeaders('sb_publishable_example', undefined, undefined, false);
  assert.equal(headers.get('apikey'), 'sb_publishable_example');
  assert.equal(headers.get('authorization'), null);
});

test('user sessions use the JWT with the project key', () => {
  const headers = supabaseHeaders('sb_publishable_example', { Prefer: 'return=minimal' }, 'user.jwt.value', true);
  assert.equal(headers.get('authorization'), 'Bearer user.jwt.value');
  assert.equal(headers.get('apikey'), 'sb_publishable_example');
  assert.equal(headers.get('content-type'), 'application/json');
  assert.equal(headers.get('prefer'), 'return=minimal');
});

test('legacy anon keys remain compatible', () => {
  const headers = supabaseHeaders('legacy.jwt.key', undefined, undefined, false);
  assert.equal(headers.get('authorization'), 'Bearer legacy.jwt.key');
});
