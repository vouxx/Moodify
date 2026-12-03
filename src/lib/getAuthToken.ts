import { createHash } from "crypto";
import { getServerSession } from "next-auth";
import { headers } from "next/headers";
import { authOptions } from "./auth";

interface AuthResult {
  accessToken: string;
  email: string;
  spotifyId: string;
  name: string;
}

/**
 * 세션(쿠키) 또는 Bearer 토큰에서 인증 정보를 추출
 * - 웹: NextAuth 세션 쿠키 사용
 * - 모바일: Authorization: Bearer <spotify_token> 사용
 */
// Bearer 토큰 → 유저 정보 조회 결과를 잠깐 캐시 (요청마다 /v1/me를 호출하지 않도록)
// 키는 토큰 원문이 아니라 SHA-256 해시. 서버리스에서는 인스턴스별 캐시.
const BEARER_CACHE_TTL = 60 * 1000;
const BEARER_NEGATIVE_TTL = 10 * 1000;
const BEARER_CACHE_MAX = 500;
const BEARER_TIMEOUT_MS = 5000;
const MAX_TOKEN_LENGTH = 2048;
const bearerCache = new Map<string, { identity: Omit<AuthResult, "accessToken"> | null; expiresAt: number }>();

function setBearerCache(key: string, identity: Omit<AuthResult, "accessToken"> | null, ttlMs: number) {
  bearerCache.delete(key);
  bearerCache.set(key, { identity, expiresAt: Date.now() + ttlMs });
  if (bearerCache.size > BEARER_CACHE_MAX) {
    const oldest = bearerCache.keys().next().value;
    if (oldest !== undefined) bearerCache.delete(oldest);
  }
}

export async function getAuthToken(): Promise<AuthResult | null> {
  // 1. 세션(쿠키) 확인
  const session = await getServerSession(authOptions);
  if (session?.accessToken) {
    // spotifyId는 DB 필터와 캐시 키로 쓰이므로 비어 있으면 인증 실패로 처리
    const spotifyId = session.user?.id ?? "";
    if (!spotifyId) return null;
    return {
      accessToken: session.accessToken,
      email: session.user?.email ?? "",
      spotifyId,
      name: session.user?.name ?? "",
    };
  }

  // 2. Bearer 토큰 fallback (모바일 앱용)
  const headersList = await headers();
  const authHeader = headersList.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const accessToken = authHeader.slice(7).trim();
  if (!accessToken || accessToken.length > MAX_TOKEN_LENGTH) return null;

  const cacheKey = createHash("sha256").update(accessToken).digest("hex");
  const cached = bearerCache.get(cacheKey);
  if (cached) {
    if (Date.now() < cached.expiresAt) {
      return cached.identity ? { accessToken, ...cached.identity } : null;
    }
    bearerCache.delete(cacheKey);
  }

  // Spotify /me 호출로 유저 정보 가져오기
  try {
    const res = await fetch("https://api.spotify.com/v1/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(BEARER_TIMEOUT_MS),
    });
    if (!res.ok) {
      // 잘못된 토큰으로 반복 호출되는 것만 짧게 막는다 (429/5xx는 일시적이므로 캐시하지 않음)
      if (res.status === 401 || res.status === 403) setBearerCache(cacheKey, null, BEARER_NEGATIVE_TTL);
      return null;
    }
    const user = await res.json();
    if (typeof user?.id !== "string" || !user.id) return null;

    const identity = {
      email: typeof user.email === "string" ? user.email : "",
      spotifyId: user.id as string,
      name: typeof user.display_name === "string" ? user.display_name : "",
    };
    setBearerCache(cacheKey, identity, BEARER_CACHE_TTL);
    return { accessToken, ...identity };
  } catch {
    return null;
  }
}
