const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function validRegistration(input) {
  if (!input || typeof input !== 'object') return false;
  const { eventId, visitorId, name, email, consent } = input;
  return typeof eventId === 'string' && uuidPattern.test(eventId)
    && typeof visitorId === 'string' && uuidPattern.test(visitorId)
    && typeof name === 'string' && name.trim().length > 0 && name.trim().length <= 120
    && typeof email === 'string' && email.trim().length <= 254
    && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email.trim()) && consent === true;
}
module.exports = { validRegistration };
