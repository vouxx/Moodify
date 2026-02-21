import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";
import { getForYouBase, getTopTracksLong } from "@/lib/forYouBase";
import { analyzeListeningPatterns } from "@/lib/listeningPatterns";
import { shuffle } from "@/lib/utils";
import type { ForYouCore } from "@/types/forYou";

const CACHE_TTL = 30 * 60 * 1000;

function formatLabel(genre: string): string {
  return genre.split(/[\s-]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const email = session.user?.email ?? "";
  const cacheKey = `for-you-core:${email}`;
  const cached = getCache<ForYouCore>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const [base, topTracksLong] = await Promise.all([
      getForYouBase(session.accessToken, email),
      getTopTracksLong(session.accessToken, email),
    ]);

    // 리스닝 패턴
    const artistGenreMap = new Map<string, string[]>();
    for (const a of base.topArtists) artistGenreMap.set(a.id, a.genres);
    const listeningPatterns = analyzeListeningPatterns(
      base.recentTracks.map((t) => ({ played_at: t.played_at, artists: t.artists })),
      artistGenreMap
    );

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
