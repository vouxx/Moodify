/**
 * 모듈 레벨 캐시로 preferences API 호출을 1회로 통합합니다.
 * page.tsx, LibraryMenu, playerContext 세 군데에서 동시에 호출해도
 * 실제 네트워크 요청은 1번만 발생합니다.
 */

let _cache: Record<string, unknown> | null = null;
let _promise: Promise<Record<string, unknown> | null> | null = null;
let _expireTimer: ReturnType<typeof setTimeout> | null = null;
// 실패 직후 재요청 폭주 방지 (서버/DB 장애 시 호출부 3곳이 연달아 재시도하던 문제)
let _failedUntil = 0;
const FAILURE_BACKOFF_MS = 15_000;

export function fetchPreferences(): Promise<Record<string, unknown> | null> {
  if (_cache) return Promise.resolve(_cache);
  if (_promise) return _promise;
  if (Date.now() < _failedUntil) return Promise.resolve(null);

  _promise = fetch("/api/user/preferences")
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      _cache = data;
      _promise = null;
      if (!data) _failedUntil = Date.now() + FAILURE_BACKOFF_MS;
      if (_expireTimer) clearTimeout(_expireTimer);
      _expireTimer = setTimeout(() => {
        _cache = null;
      }, 30_000);
      return data;
    })
    .catch(() => {
      _promise = null;
      _failedUntil = Date.now() + FAILURE_BACKOFF_MS;
      return null;
    });

  return _promise;
}

export function invalidatePreferences() {
  _cache = null;
  _failedUntil = 0;
  if (_expireTimer) clearTimeout(_expireTimer);
}
