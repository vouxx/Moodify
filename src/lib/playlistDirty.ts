import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { getCache, setCache } from "@/lib/cache";

/**
 * 플레이리스트 캐시는 서버 인스턴스마다 따로 있어서, 한 인스턴스에서 캐시를 지워도
 * 다른 인스턴스는 최대 10~15분 동안 옛 목록을 돌려준다 (방금 만든 플레이리스트가 새로고침하면 사라짐).
 * 변경이 일어난 시각을 쿠키로 남겨 두고, 그보다 먼저 만들어진 캐시는 어느 인스턴스에서든 쓰지 않는다.
 */
const DIRTY_COOKIE = "moodify_pl_dirty";
// 플레이리스트 목록(10분)·상세(15분) 캐시 TTL보다 짧으면 안 된다
const DIRTY_SECONDS = 15 * 60;
// Spotify 반영 지연 대비: 변경 직후 몇 초 안에 만들어진 캐시도 옛 것으로 본다
const SETTLE_MS = 3000;

/** 플레이리스트를 바꾼 응답에 표시를 남긴다 */
export function markPlaylistsDirty<T extends NextResponse>(res: T): T {
  res.cookies.set(DIRTY_COOKIE, String(Date.now()), {
    maxAge: DIRTY_SECONDS,
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}

async function getDirtyAt(): Promise<number> {
  const value = Number((await cookies()).get(DIRTY_COOKIE)?.value);
  return Number.isFinite(value) ? value : 0;
}

/** 이 사용자의 마지막 변경 이후에 만들어진 캐시만 돌려준다 */
export async function getPlaylistCache<T>(key: string): Promise<T | null> {
  const dirtyAt = await getDirtyAt();
  if (dirtyAt > 0) {
    const cachedAt = getCache<number>(`${key}:at`) ?? 0;
    if (cachedAt < dirtyAt + SETTLE_MS) return null;
  }
  return getCache<T>(key);
}

/** 저장 시각을 함께 기록한다 */
export function setPlaylistCache<T>(key: string, data: T, ttlMs: number): void {
  setCache(key, data, ttlMs);
  setCache(`${key}:at`, Date.now(), ttlMs);
}
