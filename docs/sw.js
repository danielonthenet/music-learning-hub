// Offline: precache the app and piano notes, then serve cache first and refresh in the background.
const V = 'v1', NOTES = [];
for (let o = 2; o <= 6; o++) for (const k of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']) NOTES.push(`vendor/sf/acoustic_grand_piano-mp3/${k}${o}.mp3`);
NOTES.push('vendor/sf/acoustic_grand_piano-mp3/C7.mp3');
const APP = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'vendor/abcjs-basic-min.js', 'vendor/abcjs-audio.css'];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll([...APP, ...NOTES])).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
