import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { enrichArtistGenres } from "@/lib/spotify";
import { buildMoodFromGenres } from "@/lib/estimateMood";
import { getCache, setCache } from "@/lib/cache";

interface ArtistInput {
  id: string;
  name: string;
}

interface MoodResult {
  moodDistribution: { mood: string; label: string; count: number }[];
  topMood: { mood: string; label: string } | null;
}

const CACHE_TTL = 5 * 60 * 1000; // 5분

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { artists } = (await req.json()) as { artists: ArtistInput[] };
    if (!artists || artists.length === 0) {
      return NextResponse.json({ moodDistribution: [], topMood: null });
    }

    // 캐시 키: 정렬된 아티스트 ID 해시
    const sortedIds = [...new Set(artists.map((a) => a.id))].sort();
    const cacheKey = `playlist-mood:${sortedIds.join(",")}`;

    const cached = getCache<MoodResult>(cacheKey);
    if (cached) return NextResponse.json(cached);

    // enrichArtistGenres는 genres 필드를 mutate함
    const enrichable = sortedIds.map((id) => {
      const a = artists.find((x) => x.id === id)!;
      return { id: a.id, name: a.name, genres: [] as string[] };
    });

    const headers = { Authorization: `Bearer ${session.accessToken}` };
    await enrichArtistGenres(enrichable, headers, 10);

    const moodDistribution = buildMoodFromGenres(enrichable);
    const topMood =
      moodDistribution.length > 0
        ? { mood: moodDistribution[0].mood, label: moodDistribution[0].label }
        : null;

    const result: MoodResult = { moodDistribution, topMood };
    setCache(cacheKey, result, CACHE_TTL);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[playlist-mood] error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
