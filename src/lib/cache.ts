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

// ── 인스턴스 간 공유 캐시 (메모리 + DB) ─────────────────────────────
// 서버리스에서는 인스턴스마다 메모리가 따로이고 배포하면 비워진다.
// Spotify 호출이 많은 결과는 DB에도 저장해 새 인스턴스가 다시 계산하지 않게 한다.

const DB_CACHE_RETRY_MS = 5 * 60 * 1000;
const CLEANUP_PROBABILITY = 0.02;
let _dbCacheDisabledUntil = 0;

function onDbCacheError(err: unknown) {
  // 테이블이 없거나 DB에 연결할 수 없으면 한동안 메모리 캐시만 쓴다 (요청마다 실패를 반복하지 않도록)
  _dbCacheDisabledUntil = Date.now() + DB_CACHE_RETRY_MS;
  console.error("[cache] DB 캐시 사용 불가, 메모리 캐시로 계속:", (err as Error)?.message);
}

/** 메모리 → DB 순으로 조회. DB에서 찾으면 남은 시간만큼 메모리에도 올린다 */
export async function getSharedCache<T>(key: string, ttlMs: number): Promise<T | null> {
  const local = getCache<T>(key);
  if (local) return local;
  if (Date.now() < _dbCacheDisabledUntil) return null;

  try {
    const { readApiCache } = await import("@/lib/db/apiCache");
    const data = await readApiCache<T>(key);
    // DB의 남은 만료 시간을 따로 읽지 않고, 메모리에는 짧게만 올린다 (만료된 값을 오래 쥐지 않도록)
    if (data !== null) setCache(key, data, Math.min(ttlMs, 5 * 60 * 1000));
    return data;
  } catch (err) {
    onDbCacheError(err);
    return null;
  }
}

/** 메모리와 DB에 함께 저장. DB 저장 실패는 무시한다 */
export async function setSharedCache<T>(key: string, data: T, ttlMs: number): Promise<void> {
  setCache(key, data, ttlMs);
  if (Date.now() < _dbCacheDisabledUntil) return;

  try {
    const { writeApiCache, deleteExpiredApiCache } = await import("@/lib/db/apiCache");
    await writeApiCache(key, data, new Date(Date.now() + ttlMs));
    if (Math.random() < CLEANUP_PROBABILITY) await deleteExpiredApiCache();
  } catch (err) {
    onDbCacheError(err);
  }
}
