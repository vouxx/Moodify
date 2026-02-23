import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";
import { getForYouBase, getTopTracksLong } from "@/lib/forYouBase";
import { analyzeListeningPatterns } from "@/lib/listeningPatterns";
import { shuffle } from "@/lib/utils";
import clientPromise from "@/lib/mongodb";
import type { ForYouCore } from "@/types/forYou";

const CACHE_TTL = 30 * 60 * 1000;
const DB_NAME = "moodify";
const LISTENING_COLLECTION = "listening_history";

function formatLabel(genre: string): string {
  return genre.split(/[\s-]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

/** recently-played를 MongoDB에 누적 저장 (fire-and-forget) */
async function saveListeningHistory(
  spotifyId: string,
  tracks: { played_at?: string; artists?: { id: string; name: string }[] }[]
) {
  try {
    const client = await clientPromise;
    const col = client.db(DB_NAME).collection(LISTENING_COLLECTION);

    // played_at이 있는 트랙만 저장, 이미 존재하면 skip
    const docs = tracks
      .filter((t) => t.played_at)
      .map((t) => ({
        spotifyId,
        played_at: t.played_at!,
        artists: t.artists ?? [],
      }));

    if (docs.length === 0) return;

    // played_at 기준 중복 방지 (ordered: false로 에러 무시)
    await col.insertMany(docs, { ordered: false }).catch((err) => {
      // duplicate key errors are expected, ignore them
      if (err?.code !== 11000) console.error("[listening_history] insert error:", err);
    });

    // 인덱스 보장 (최초 1회)
    await col.createIndex({ spotifyId: 1, played_at: 1 }, { unique: true }).catch(() => {});
  } catch {
    // MongoDB 연결 실패 시 무시
  }
}

/** MongoDB에서 누적된 리스닝 히스토리 가져오기 */
async function getAccumulatedHistory(spotifyId: string): Promise<
  { played_at: string; artists: { id: string; name: string }[] }[]
> {
  try {
    const client = await clientPromise;
    const col = client.db(DB_NAME).collection(LISTENING_COLLECTION);
    const docs = await col
      .find({ spotifyId })
      .sort({ played_at: -1 })
      .limit(500) // 최근 500개까지
      .toArray();
    return docs.map((d) => ({
      played_at: d.played_at,
      artists: d.artists ?? [],
    }));
  } catch {
    return [];
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const email = session.user?.email ?? "";
  const spotifyId = session.user?.id ?? "";
  const cacheKey = `for-you-core:${email}`;
  const cached = getCache<ForYouCore>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const [base, topTracksLong] = await Promise.all([
      getForYouBase(session.accessToken, email),
      getTopTracksLong(session.accessToken, email),
    ]);

    // recently-played를 MongoDB에 누적 저장 (비동기, 응답 대기 안 함)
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

    // MongoDB에서 누적 데이터 가져오기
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

    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[for-you/core]", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
