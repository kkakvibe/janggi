/* 훈수장기 서비스 워커: 처음 한 번 받아 두면 인터넷 없이도 열려요.
   - 이 사이트(같은 주소)의 파일만 보관하고 꺼내 줍니다. 다른 곳으로는 아무 요청도 보내지 않아요.
   - 파일이 바뀌면 VERSION이 바뀌어 새 버전으로 갈아 끼웁니다. */
const VERSION = '9604d7c61952';
const CACHE = 'hunsu-' + VERSION;
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/apple-touch-icon.png", "./icons/favicon-48.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('hunsu-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // 다른 사이트 요청은 건드리지 않음
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html').then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});
