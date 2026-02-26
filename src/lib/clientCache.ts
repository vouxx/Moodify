/** 통합 클라이언트 캐시 (sessionStorage 기반)
 *
 * CACHE_VERSION을 올리면 모든 클라이언트 캐시가 자동 무효화됩니다.
 * 개별 키에 _v1, _v2 접미사를 붙일 필요 없음.
 */

const CACHE_VERSION = 1;

interface CacheEntry<T> {
  v: number;
  ts: number;
  data: T;
}

/** sessionStorage에서 캐시 데이터 읽기 (버전 불일치 시 null, maxAgeMs 초과 시 null) */
export function readCache<T>(key: string, maxAgeMs?: number): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const entry: CacheEntry<T> = JSON.parse(raw);
    if (entry.v !== CACHE_VERSION) {
      sessionStorage.removeItem(key);
      return null;
    }
    if (maxAgeMs !== undefined && Date.now() - entry.ts > maxAgeMs) {
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

/** sessionStorage에 캐시 데이터 저장 */
export function writeCache<T>(key: string, data: T): void {
  try {
    const entry: CacheEntry<T> = { v: CACHE_VERSION, data, ts: Date.now() };
    sessionStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // sessionStorage full — silently fail
  }
}

/** 특정 캐시 키 삭제 */
export function invalidateClientCache(key: string): void {
  try {
    sessionStorage.removeItem(key);
  } catch {}
}
