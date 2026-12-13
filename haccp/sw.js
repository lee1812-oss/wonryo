// 빵을그리다 HACCP 현장점검 (haccp/) 오프라인 캐시 v031 · 2026-12-14 09:30
// 이 폴더(haccp/)만 맡음. 화면(index.html)·hcheck.js·version.json은 네트워크 우선(캐시 없이 받아 새 배포 바로 반영), 인터넷이 끊기면 저장해 둔 것으로 열림.
// 새 sw는 바로 적용(skipWaiting + clients.claim). v024: 제목 버튼이 보내는 'skip'(대기 중 sw 바로 적용)·'fill'(지운 캐시 다시 채우기) 메시지 받음.
const CACHE = 'hck-app-v031';
// v031: 노랑 현장 점검 포인트 자료 sfpts.js·빈 점검표 pts.html 추가(네트워크 우선)
const ASSETS = ['./', './index.html', './hcheck.js', './sfpts.js', './pts.html', './jsqr.js', './manifest.webmanifest', './icon_192.png', './icon_512.png', './icon_apple.png', './icon_maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^hck-app-/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => {
  const t = e.data && e.data.t;
  if (t === 'skip') self.skipWaiting();
  else if (t === 'fill') e.waitUntil(caches.open(CACHE).then(c => c.keys().then(ks => ks.length >= ASSETS.length ? null : c.addAll(ASSETS))).catch(() => {}));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || u.pathname.indexOf(new URL('./', self.registration.scope).pathname) !== 0) return;
  const isVer = /version\.json$/.test(u.pathname);
  const isPage = e.request.mode === 'navigate' || /\/(index\.html)?$|hcheck\.js$|sfpts\.js$|pts\.html$/.test(u.pathname) || isVer;
  const req = isPage ? new Request(u.origin + u.pathname + (isVer ? u.search : ''), { cache: 'no-store' }) : e.request;
  const key = isPage ? (isVer ? './version.json' : /hcheck\.js$/.test(u.pathname) ? './hcheck.js' : /sfpts\.js$/.test(u.pathname) ? './sfpts.js' : /pts\.html$/.test(u.pathname) ? './pts.html' : './index.html') : e.request;
  e.respondWith(fetch(req).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key, cp)); } return r; })
    .catch(() => caches.match(key, { ignoreSearch: true }).then(r => r || (isVer ? new Response('{}', { headers: { 'Content-Type': 'application/json' } }) : caches.match('./index.html')))));
});
