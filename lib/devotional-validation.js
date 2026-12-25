const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function validId(value) { return typeof value === 'string' && uuidPattern.test(value); }
function validComment(name, body) {
  return typeof name === 'string' && typeof body === 'string' && name.trim().length > 0 && name.trim().length <= 80 && body.trim().length > 0 && body.trim().length <= 1000;
}
module.exports = { validId, validComment };
