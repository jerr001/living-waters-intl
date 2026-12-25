/** Parse a datetime-local value as UTC, rejecting impossible or ambiguous dates. */
function parseUtcDateTime(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) || value.startsWith('0000-')) return null;
  const timestamp = Date.parse(`${value}:00.000Z`);
  if (!Number.isFinite(timestamp)) return null;
  const result = new Date(timestamp).toISOString();
  return result === `${value}:00.000Z` ? result : null;
}

module.exports = { parseUtcDateTime };
