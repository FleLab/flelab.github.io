const CACHE = 'fle-lab-v9-possessifs';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './fullscreen.js?v=1', './portal-back.js', './miniatures/fle-brand.js?v=1', './miniatures/fle-beginner.js?v=1', './miniatures/fle-beginner.js?v=2', './miniatures/fle-beginner.js?v=3', './miniatures/fle-beginner.css?v=1'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(url => new Request(url, {cache:'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', self.location.href).pathname)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request, {cache:'reload'}).catch(() => caches.match('./index.html')));
  } else {
    event.respondWith(caches.match(event.request).then(res => res || fetch(event.request)));
  }
});
