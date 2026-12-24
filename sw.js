// Keeps the whole game on the phone so it opens without a connection.
// An update is downloaded whole under a new name and used the next time the game is opened from scratch.
// The name is a fingerprint of the files: run `node tests/stamp.js` after any change.
const CACHE = 'cherry-cakes-9d8f8471-v2.3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'fonts/lilita.woff2', 'fonts/nunito.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  ...['main', 'ui', 'play', 'shift', 'kitchen', 'bench', 'contest', 'challenges', 'coach', 'scene', 'store', 'audio', 'synth', 'draw', 'art-food', 'art-people', 'recipes', 'people', 'towns', 'stories', 'stickers', 'art-towns', 'pages', 'secrets', 'week', 'pet', 'album', 'extras', 'goodies', 'news'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('cherry-cakes-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const hit = await (await caches.open(CACHE)).match(e.request, { ignoreSearch: true }); return hit || fetch(e.request);
  })());
});
