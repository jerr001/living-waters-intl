import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { createPostSlug } from '../lib/post-slug.js';
test('automatically creates safe and distinct URLs from post titles', () => {
 const a=createPostSlug('Night of Prayer & Worship'); const b=createPostSlug('Night of Prayer & Worship');
 assert.match(a, /^night-of-prayer-worship-[0-9a-f]{16}$/); assert.notEqual(a,b);
 assert.match(createPostSlug('你好'), /^post-[0-9a-f]{16}$/);
});
