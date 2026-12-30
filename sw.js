// 빵을그리다 통합 재고관리 오프라인 캐시 — index.html·finished.html(완제품·생지)·inspect.html(육안검사)은 네트워크 우선(브라우저 HTTP 캐시 우회 → 최신 배포 즉시 반영), 실패 시 캐시
const CACHE = 'wonryo-v335';
const ASSETS = ['./', './index.html', './field.html', './field_patch.js', './field_request.js', './field_dayend.js', './field_ec2chk.js', './manifest.webmanifest', './admin_192.png', './admin_512.png', './admin_apple.png', './brand_logo.png', './logo_mark.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (/\/(order[\w.-]*|privacy\.html)$/.test(new URL(e.request.url).pathname)) return;   /* v214: 거래처 주문서(order.html·order-sw.js 등)는 관리 앱 캐시와 섞지 않음 */
  const isPage = e.request.mode === 'navigate' || /index\.html$|finished\.html$|inspect\.html$|\/$/.test(new URL(e.request.url).pathname);
  const req = isPage ? new Request(e.request.url, { cache: 'no-store' }) : e.request;
  e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
