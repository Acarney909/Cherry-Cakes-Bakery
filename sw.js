// Keeps the whole game on the phone so it opens without a connection.
// An update is downloaded whole under a new name and takes over at once. The page (js/main.js) then starts again as soon as nobody is in the middle of something.
// The name is a fingerprint of the files: run `node tests/stamp.js` after any change.
const CACHE = 'cherry-cakes-61dabb68-v3.3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'fonts/lilita.woff2', 'fonts/nunito.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  ...['main', 'ui', 'play', 'shift', 'kitchen', 'bench', 'contest', 'challenges', 'coach', 'scene', 'store', 'audio', 'synth', 'draw', 'art-food', 'art-people', 'recipes', 'people', 'towns', 'stories', 'stickers', 'art-towns', 'pages', 'secrets', 'week', 'pet', 'album', 'extras', 'goodies', 'motion', 'moves', 'dayart', 'news', 'shops', 'shops/roof', 'shops/reef', 'shops/fairy', 'shops/shroom', 'shops/cruise', 'shops/swamp', 'shops/pastel', 'shops/candy', 'shops/carnival', 'shops/tavern', 'shops/dino', 'shops/love', 'map'].map(f => `js/${f}.js`)];
let began = 0; // stays 0 when the phone restarted this worker in between: then nobody is disturbed
// every file is asked for by the name of this version, so no server in between can hand out an older one
self.addEventListener('install', e => e.waitUntil((async () => {
  began = Date.now(); const c = await caches.open(CACHE); await Promise.all(FILES.map(async f => { const r = await fetch(`${f}?v=${CACHE}`, { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(f, r); })); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(n => n.startsWith('cherry-cakes-') && n !== CACHE); await self.clients.claim();
  // up to version 2.3 the page did not know how to start itself again, so this does it once, and only when the download was so quick that she cannot be in the middle of a day yet. Otherwise it waits for the next fresh start.
  // Not awaited: the page can only load when this is done
  if (Date.now() - began < 8000 && old.some(n => !n.includes('-v') || n.endsWith('-v2.3'))) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
  await Promise.all(old.map(n => caches.delete(n)));
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const hit = await (await caches.open(CACHE)).match(e.request, { ignoreSearch: true }); return hit || fetch(e.request);
  })());
});
