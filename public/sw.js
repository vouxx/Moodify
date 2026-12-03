// 이 파일(또는 offline.html)을 바꿀 때마다 버전을 올린다.
// 버전이 바뀌면 activate 단계에서 이전 캐시가 모두 삭제된다.
const CACHE_VERSION = "v2";
const CACHE_NAME = `moodify-offline-${CACHE_VERSION}`;
// 세션/레이아웃에 의존하지 않는 정적 폴백 (사용자별 데이터 없음)
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

// 페이지 이동(navigate) 요청이 네트워크 실패했을 때만 폴백을 돌려준다.
// API 응답이나 다른 HTML은 캐시하지 않는다.
self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(() =>
      caches
        .match(OFFLINE_URL)
        .then((r) => r || new Response("Offline", { status: 503 }))
    )
  );
});
