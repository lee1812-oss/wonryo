// 빵을그리다 HACCP 현장점검 (haccp/) 오프라인 캐시 v021 · 2026-12-03 14:26
// 이 폴더(haccp/)만 맡음. 화면·hcheck.js는 네트워크 우선(새 배포 바로 반영), 인터넷이 끊기면 저장해 둔 것으로 열림.
const CACHE = 'hck-app-v021';
const ASSETS = ['./', './index.html', './hcheck.js', './jsqr.js', './manifest.webmanifest', './icon_192.png', './icon_512.png', './icon_apple.png', './icon_maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^hck-app-/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || u.pathname.indexOf(new URL('./', self.registration.scope).pathname) !== 0) return;
  const isPage = e.request.mode === 'navigate' || /\/(index\.html)?$|hcheck\.js$/.test(u.pathname);
  const req = isPage ? new Request(u.origin + u.pathname, { cache: 'no-store' }) : e.request;
  const key = isPage ? (/hcheck\.js$/.test(u.pathname) ? './hcheck.js' : './index.html') : e.request;
  e.respondWith(fetch(req).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key, cp)); } return r; })
    .catch(() => caches.match(key, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
