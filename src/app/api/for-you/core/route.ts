import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { getSharedCache, setSharedCache } from "@/lib/cache";
import { getForYouBase, getTopTracksLong } from "@/lib/forYouBase";
import { analyzeListeningPatterns } from "@/lib/listeningPatterns";
import { shuffle } from "@/lib/utils";
import { getListeningEntries, saveListeningEntries } from "@/lib/db/listeningHistory";
import type { ForYouCore } from "@/types/forYou";

const CACHE_TTL = 30 * 60 * 1000;

function formatLabel(genre: string): string {
  return genre.split(/[\s-]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

/** recently-played를 DB에 누적 저장 (fire-and-forget, 실패해도 응답에 영향 없음) */
async function saveListeningHistory(
  spotifyId: string,
  tracks: { played_at?: string; artists?: { id: string; name: string }[] }[]
) {
  try {
    await saveListeningEntries(
      spotifyId,
      tracks
        .filter((t) => t.played_at)
        .map((t) => ({
          played_at: t.played_at!,
          artists: (t.artists ?? []).map((a) => ({ id: a.id, name: a.name })),
        }))
    );
  } catch (err) {
    console.error("[listening_history] insert error:", (err as Error)?.message);
  }
}

/** DB에 누적된 리스닝 히스토리 가져오기 (최근 500개까지) */
async function getAccumulatedHistory(spotifyId: string) {
  try {
    return await getListeningEntries(spotifyId, 500);
  } catch {
    return [];
  }
}

export async function GET() {
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { accessToken, spotifyId } = auth;
  const cacheKey = `for-you-core:${spotifyId}`;
  const cached = await getSharedCache<ForYouCore>(cacheKey, CACHE_TTL);
  if (cached) return NextResponse.json(cached);

  try {
    const [base, topTracksLong] = await Promise.all([
      getForYouBase(accessToken, spotifyId),
      getTopTracksLong(accessToken, spotifyId),
    ]);

    // recently-played를 DB에 누적 저장 (비동기, 응답 대기 안 함)
    if (spotifyId) {
      saveListeningHistory(
        spotifyId,
        base.recentTracks.map((t) => ({ played_at: t.played_at, artists: t.artists }))
      );
    }

    // 리스닝 패턴: 누적 데이터 사용
    const artistGenreMap = new Map<string, string[]>();
    for (const a of base.topArtists) artistGenreMap.set(a.id, a.genres);

    let patternSource = base.recentTracks.map((t) => ({ played_at: t.played_at, artists: t.artists }));

    // DB에서 누적 데이터 가져오기
    if (spotifyId) {
      const accumulated = await getAccumulatedHistory(spotifyId);
      if (accumulated.length > patternSource.length) {
        patternSource = accumulated;
      }
    }

    const listeningPatterns = analyzeListeningPatterns(patternSource, artistGenreMap);

    // 다시 들어볼까
    const recentIdSet = new Set(base.recentIds);
    const rediscover = shuffle(topTracksLong.filter((t) => !recentIdSet.has(t.id))).slice(0, 10);

    const result: ForYouCore = {
      recentlyPlayed: base.recentTracks,
      listeningPatterns,
      rediscover,
      recommendationGenres: base.sortedGenres.slice(0, 3).map(formatLabel),
      playlistProfile: base.playlistProfile,
    };

    await setSharedCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[for-you/core]", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
