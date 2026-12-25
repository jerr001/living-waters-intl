import { test } from 'node:test';
import assert from 'node:assert/strict';
import media from '../lib/media-validation.js';
const { validMediaUpload, safeMediaName, validMediaPath, maxMediaBytes } = media;

test('only supported files within the size limit are accepted', () => {
  assert.equal(validMediaUpload('sermon.mp3', 'audio/mpeg', 1024), true);
  assert.equal(validMediaUpload('image.svg', 'image/svg+xml', 1024), false);
  assert.equal(validMediaUpload('image.png', 'image/png', 0), false);
  assert.equal(validMediaUpload('image.png', 'image/png', maxMediaBytes + 1), false);
  assert.equal(validMediaUpload('image.png', 'image/png', 1.2), false);
});

test('file paths cannot contain directories or traversal', () => {
  const safe = safeMediaName('../../a file.pdf');
  assert.equal(safe.includes('/'), false);
  assert.equal(safe.startsWith('.'), false);
  assert.equal(validMediaPath(`4c16f8c9-0438-4d3d-bab7-820488fd470a--${safe}`), true);
  assert.equal(validMediaPath('4c16f8c9-0438-4d3d-bab7-820488fd470a--../file.pdf'), false);
});
