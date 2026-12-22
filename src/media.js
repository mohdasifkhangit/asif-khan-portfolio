export function youtubeId(value) {
  try {
    const u = new URL(value);
    if (!['https:', 'http:'].includes(u.protocol)) return null;
    const host = u.hostname.toLowerCase();
    const path = u.pathname.split('/').filter(Boolean);
    let id;
    if (host === 'youtu.be') id = path[0];
    else if (['youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'].includes(host)) {
      id = path[0] === 'watch' ? u.searchParams.get('v') :
        ['embed','shorts','live'].includes(path[0]) ? path[1] : null;
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : null;
  } catch { return null; }
}
export function localAsset(path, base = '/') {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return base.replace(/\/?$/, '/') + path.replace(/^\/+/, '');
}
