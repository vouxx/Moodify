/** 유저별 서버 메모리 캐시 (TTL 기반) */

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<any>>();

/** 캐시에서 가져오기. 만료됐으면 null 반환 */
export function getCache<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.data as T;
}

/** 캐시에 저장 (ttlMs: 밀리초 단위 TTL) */
export function setCache<T>(key: string, data: T, ttlMs: number): void {
  store.set(key, { data, expiresAt: Date.now() + ttlMs });
}

/** 특정 키 삭제 */
export function invalidateCache(key: string): void {
  store.delete(key);
}
