/** Build gateway headers without treating a publishable key as a user JWT. */
function supabaseHeaders(key, initialHeaders, token, hasBody) {
  const headers = new Headers(initialHeaders);
  headers.set('apikey', key);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  else if (!key.startsWith('sb_publishable_')) headers.set('Authorization', `Bearer ${key}`);
  else headers.delete('Authorization');
  if (hasBody) headers.set('Content-Type', 'application/json');
  return headers;
}
module.exports = { supabaseHeaders };
