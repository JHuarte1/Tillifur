/* Tillifur service worker: streams photos and videos from Google Drive.
   The page asks for media/<fileId>; this adds the Google sign-in and passes
   byte ranges through, so videos can start playing and seek before they finish downloading. */
let tok = null, exp = 0;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  if (e.data && 'token' in e.data) { tok = e.data.token; exp = e.data.exp || 0; }
});

async function getToken() {
  if (tok && exp > Date.now()) return tok;
  const cs = await self.clients.matchAll({ type: 'window' });
  for (const c of cs) {
    const d = await new Promise(r => {
      const ch = new MessageChannel();
      ch.port1.onmessage = e => r(e.data);
      c.postMessage({ need: 'token' }, [ch.port2]);
      setTimeout(() => r(null), 2000);
    });
    if (d && d.token) { tok = d.token; exp = d.exp; return tok; }
  }
  return null;
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  const m = u.pathname.match(/\/media\/([A-Za-z0-9_-]+)$/);
  if (!m) return;
  e.respondWith(serve(e.request, m[1], u));
});

async function serve(req, id, u) {
  const cacheable = u.searchParams.has('c');
  const type = u.searchParams.get('type') || 'application/octet-stream';
  const size = +u.searchParams.get('size') || 0;
  const key = 'https://tillifur.invalid/thumb/' + id;
  if (cacheable) { const hit = await caches.match(key); if (hit) return hit; }

  const t = await getToken();
  if (!t) return new Response('', { status: 401 });
  const headers = { Authorization: 'Bearer ' + t };

  let start = 0, end = -1;
  const range = req.headers.get('range');
  if (range && size) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    if (m) {
      if (m[1] === '') { start = Math.max(0, size - (+m[2] || 0)); end = size - 1; }
      else { start = +m[1]; end = m[2] ? Math.min(+m[2], size - 1) : size - 1; }
      headers.Range = `bytes=${start}-${end}`;
    }
  }

  const r = await fetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?alt=media', { headers });
  if (!r.ok) return new Response('', { status: r.status });

  if (headers.Range) {
    return new Response(r.body, {
      status: 206,
      headers: {
        'Content-Type': type,
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Content-Length': String(end - start + 1),
        'Accept-Ranges': 'bytes'
      }
    });
  }
  const h = { 'Content-Type': type, 'Accept-Ranges': 'bytes' };
  if (size) h['Content-Length'] = String(size);
  const res = new Response(r.body, { status: 200, headers: h });
  if (cacheable) { try { const c = await caches.open('tillifur-thumbs'); await c.put(key, res.clone()); } catch {} }
  return res;
}
