/** 유저별 서버 메모리 캐시 (TTL + LRU 기반) */

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const MAX_ENTRIES = 100;
const store = new Map<string, CacheEntry<any>>();

/** 캐시에서 가져오기. 만료됐으면 null 반환 */
export function getCache<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  // LRU: 접근 시 맵 끝으로 이동
  store.delete(key);
  store.set(key, entry);
  return entry.data as T;
}

/** 캐시에 저장 (ttlMs: 밀리초 단위 TTL) */
export function setCache<T>(key: string, data: T, ttlMs: number): void {
  if (store.has(key)) store.delete(key);
  store.set(key, { data, expiresAt: Date.now() + ttlMs });
  // LRU: 최대 항목 수 초과 시 가장 오래된 항목 제거
  if (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }
}

/** 특정 키 삭제 */
export function invalidateCache(key: string): void {
  store.delete(key);
}
