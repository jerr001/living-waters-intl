function normalizeSearch(input) { return input.trim().replace(/\s+/g, ' ').slice(0, 80); }
function validSearch(input) { return /^[\p{L}\p{N}\s'-]+$/u.test(input); }
module.exports = { normalizeSearch, validSearch };
