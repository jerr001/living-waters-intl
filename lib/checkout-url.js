function safeCheckoutUrl(value) {
  if (typeof value !== 'string' || value.length > 2000) return false;
  if (!value) return true;
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; }
  catch { return false; }
}
module.exports = { safeCheckoutUrl };
