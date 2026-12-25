function safeSitePath(value) {
  return typeof value === 'string' && (value === '' || (value.length <= 300 && /^\/(?!\/)[A-Za-z0-9/_#-]*$/.test(value)));
}
function safeContactEmail(value) {
  return typeof value === 'string' && (value === '' || (value.length <= 254 && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value)));
}
function safeContactPhone(value) {
  if (typeof value !== 'string') return false;
  if (!value) return true;
  if (!/^\+?[0-9 ()-]+$/.test(value) || value.length > 40) return false;
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}
function safeXProfile(value) {
  if (typeof value !== 'string') return false;
  if (!value) return true;
  if (value.length > 300) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port && !url.search && !url.hash
      && ['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com'].includes(url.hostname)
      && /^\/[A-Za-z0-9_]{1,15}\/?$/.test(url.pathname);
  } catch { return false; }
}
module.exports = { safeSitePath, safeContactEmail, safeContactPhone, safeXProfile };
