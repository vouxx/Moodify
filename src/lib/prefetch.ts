/**
 * 모듈 레벨 캐시로 preferences API 호출을 1회로 통합합니다.
 * page.tsx, LibraryMenu, playerContext 세 군데에서 동시에 호출해도
 * 실제 네트워크 요청은 1번만 발생합니다.
 */

let _cache: Record<string, unknown> | null = null;
let _promise: Promise<Record<string, unknown> | null> | null = null;
let _expireTimer: ReturnType<typeof setTimeout> | null = null;

export function fetchPreferences(): Promise<Record<string, unknown> | null> {
  if (_cache) return Promise.resolve(_cache);
  if (_promise) return _promise;

  _promise = fetch("/api/user/preferences")
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      _cache = data;
      _promise = null;
      if (_expireTimer) clearTimeout(_expireTimer);
      _expireTimer = setTimeout(() => {
        _cache = null;
      }, 30_000);
      return data;
    })
    .catch(() => {
      _promise = null;
      return null;
    });

  return _promise;
}

export function invalidatePreferences() {
  _cache = null;
  if (_expireTimer) clearTimeout(_expireTimer);
}
