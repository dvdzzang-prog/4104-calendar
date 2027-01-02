/* R4104 · M5121 실시간 관제 — 서비스 워커 (전용 캐시 이름으로 기존 6노선 앱과 분리)
 *  · 정적 자산(앱 껍데기): 캐시 우선 + 뒤에서 최신본으로 조용히 갱신
 *  · /api/* · /health · 다른 출처(Worker) 요청: 손대지 않고 브라우저에 맡김 (network-only → 실시간성 보장)
 */
const VERSION = 'busmon-r4104-m5121-v1.0.0';
const SHELL = [
  './',
  './index.html',
  './app.js',
  './routes_data.js',
  './preview_data.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  /* 다른 출처(Worker 중계)·API 경로는 서비스 워커가 가로채지 않는다 */
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/') || url.pathname.endsWith('/health')) return;

  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const isNav = req.mode === 'navigate';
    const key = isNav ? new URL('./index.html', self.location.href).href : req;

    const cached = await cache.match(key, { ignoreSearch: true });
    const fresh = fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          cache.put(key, res.clone()).catch(() => {});
        }
        return res;
      })
      .catch(() => null);

    if (cached) {
      event.waitUntil(fresh);
      return cached;
    }
    const res = await fresh;
    if (res) return res;
    if (isNav) {
      const fallback = await cache.match('./index.html');
      if (fallback) return fallback;
    }
    return new Response('오프라인 상태예요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  })());
});
