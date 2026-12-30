/* 훈수장기 서비스 워커: 처음 한 번 받아 두면 인터넷 없이도 열려요.
   - 이 사이트(같은 주소)의 파일만 보관하고 꺼내 줍니다. 다른 곳으로는 아무 요청도 보내지 않아요.
   - 파일이 바뀌면 VERSION이 바뀌어 새 버전으로 갈아 끼웁니다. */
const VERSION = 'fa0a091cc32e';
const CACHE = 'hunsu-' + VERSION;
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png", "./icons/favicon-48.png", "./splash/0e0802.webp", "./splash/3a54d9.webp", "./splash/418605.webp", "./splash/a17b00.webp", "./splash/ace510.webp"];
// 놀자 친구 그림: 18종 × 옷 5벌
const FRIENDS = 'tiger rabbit bear cat dog mouse ox dragon snake horse sheep monkey chicken pig frog dino penguin turtle'.split(' ').flatMap(id => [1, 2, 3, 4, 5].map(k => `./friends/${id}-${k}.webp`)).concat(['./photo/old.webp', './photo/yong.webp', './photo/tree.webp', './photo/park.webp']);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(async c => {
      await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
      await Promise.allSettled(FRIENDS.map(f => c.add(f))); // 친구 그림이 하나 빠져 있어도 앱은 바뀌게
    }));
});
// 화면에서 [바꾸기]를 눌렀을 때만 새 버전으로 바꿔요
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });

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
  // cacheName: 같은 사이트의 다른 놀자 앱 저장본은 보지 않아요 (한자 파일이 잘못 올라갔던 기기에서 한자가 계속 나오던 문제)
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html', { cacheName: CACHE }).then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true, cacheName: CACHE }).then(r => r || fetch(req)));
});
