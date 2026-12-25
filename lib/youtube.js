const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;

function youtubeVideoId(input) {
  if (typeof input !== 'string' || !input || input.length > 2048) return null;
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    let id = null;
    const parts = url.pathname.split('/').filter(Boolean);
    if (url.hostname === 'youtu.be' && parts.length === 1) id = parts[0];
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      if (url.pathname === '/watch') {
        const ids = url.searchParams.getAll('v');
        if (ids.length === 1) id = ids[0];
      } else if (parts.length === 2 && ['embed', 'shorts', 'live'].includes(parts[0])) id = parts[1];
    } else if (['youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname) && parts.length === 2 && parts[0] === 'embed') id = parts[1];
    return id && videoIdPattern.test(id) ? id : null;
  } catch { return null; }
}

function validYoutubeId(value) { return typeof value === 'string' && videoIdPattern.test(value); }
module.exports = { youtubeVideoId, validYoutubeId };
