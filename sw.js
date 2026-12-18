// 離線快取。VERSION 由 scripts/stamp-sw.js 依檔案內容自動更新，內容一改就會換新快取。
// 同一個 github.io 網域上還有其他 App 的快取，這裡只清 ice- 開頭的舊快取。
const VERSION = 'v-03240e5cde';
const CACHE = 'ice-' + VERSION;
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/shortcut.png',
  './icons/her-aurora.png',
  './img/group.webp',
  './img/lumi.webp',
  './img/momo.webp',
  './img/nono.webp',
  './img/coco.webp'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('ice-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 頁面：先上網拿最新版，離線時用快取
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put('./index.html', copy));
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 其他檔案：先用快取
  event.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
