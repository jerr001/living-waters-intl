import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { youtubeVideoId, validYoutubeId } from '../lib/youtube.js';

test('accepts supported YouTube video links and extracts only the video ID', () => {
  for (const url of ['https://www.youtube.com/watch?v=abcdefghijk', 'https://youtu.be/abcdefghijk?t=42', 'https://m.youtube.com/shorts/abcdefghijk', 'https://www.youtube.com/live/abcdefghijk', 'https://www.youtube-nocookie.com/embed/abcdefghijk']) {
    assert.equal(youtubeVideoId(url), 'abcdefghijk');
  }
  assert.equal(validYoutubeId('abc-def_123'), true);
});

test('rejects non-video, malformed, or deceptive URLs', () => {
  for (const url of ['', 'http://youtube.com/watch?v=abcdefghijk', 'https://youtube.com.evil.test/watch?v=abcdefghijk', 'https://user@youtube.com/watch?v=abcdefghijk', 'https://youtube.com:444/watch?v=abcdefghijk', 'https://youtube.com/watch?v=abcdefghijk&v=otherid1234', 'https://youtu.be/abcdefghijk/extra', 'https://youtube.com/playlist?list=abcdefghijk', 'https://youtube.com/watch?v=bad', 'javascript:alert(1)']) {
    assert.equal(youtubeVideoId(url), null);
  }
  assert.equal(validYoutubeId('abcdefghijk/extra'), false);
});
