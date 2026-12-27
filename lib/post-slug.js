function createPostSlug(title) {
  const base = title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90).replace(/-+$/, '') || 'post';
  return `${base}-${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
}
module.exports = { createPostSlug };
