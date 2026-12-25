const maxMediaBytes = 50 * 1024 * 1024;
const allowedMediaTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/x-wav', 'video/mp4', 'application/pdf']);

function validMediaUpload(name, mime, size) {
  return typeof name === 'string' && name.length > 0 && name.length <= 255 && typeof mime === 'string' && allowedMediaTypes.has(mime) && Number.isSafeInteger(size) && size > 0 && size <= maxMediaBytes;
}

function safeMediaName(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/^\.+/, '').slice(0, 120) || 'file';
}

function validMediaPath(path) {
  return typeof path === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}--[a-zA-Z0-9._-]{1,120}$/i.test(path);
}

module.exports = { maxMediaBytes, validMediaUpload, safeMediaName, validMediaPath };
