/**
 * 인메모리 고정 윈도우 rate limiter.
 *
 * 주의: 프로세스 메모리에만 저장되므로 서버리스 환경에서는 인스턴스별로 따로 카운트된다.
 * 비용 폭주를 막는 1차 방어선일 뿐이며, 엄밀한 한도가 필요하면 외부 저장소(Redis 등)로 교체해야 한다.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 5000;
const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  ok: boolean;
  /** 한도 초과 시 다시 시도할 수 있을 때까지 남은 초 */
  retryAfterSec: number;
}

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    // 만료된 버킷 정리 (맵이 무한히 커지지 않도록)
    if (buckets.size >= MAX_BUCKETS) {
      for (const [k, b] of buckets) {
        if (now >= b.resetAt) buckets.delete(k);
      }
      if (buckets.size >= MAX_BUCKETS) {
        const oldest = buckets.keys().next().value;
        if (oldest !== undefined) buckets.delete(oldest);
      }
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }

  if (bucket.count >= limit) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }

  bucket.count++;
  return { ok: true, retryAfterSec: 0 };
}

/** 프록시 헤더에서 클라이언트 IP 추출 (없으면 "unknown" — 이 경우 전역 한도처럼 동작) */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "unknown";
}
