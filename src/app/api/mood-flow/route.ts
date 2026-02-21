import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { MOOD_MAP, type Mood } from "@/lib/recommend";
import { getRecommendations, type RecommendationParams } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";

const CACHE_TTL = 3 * 60 * 1000; // 3분
const VALID_MOODS = Object.keys(MOOD_MAP) as Mood[];

function lerp(a: number, b: number, t: number): number {
  return Math.round((a + (b - a) * t) * 100) / 100;
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const startMood = searchParams.get("start") as Mood | null;
    const endMood = searchParams.get("end") as Mood | null;

    if (!startMood || !endMood || !VALID_MOODS.includes(startMood) || !VALID_MOODS.includes(endMood)) {
      return NextResponse.json({ error: "Invalid mood" }, { status: 400 });
    }

    const cacheKey = `mood-flow:${startMood}:${endMood}`;
    const cached = getCache<any>(cacheKey);
    if (cached) return NextResponse.json(cached);

    const startProfile = MOOD_MAP[startMood];
    const endProfile = MOOD_MAP[endMood];

    // 3단계 보간: start(100%) → mid(50/50) → end(100%)
    const phases: { t: number; genres: string[] }[] = [
      { t: 0.0, genres: startProfile.genres },
      { t: 0.5, genres: [...new Set([...startProfile.genres.slice(0, 1), ...endProfile.genres.slice(0, 2)])] },
      { t: 1.0, genres: endProfile.genres },
    ];

    const allTracks: any[] = [];
    const seenIds = new Set<string>();

    for (const phase of phases) {
      const params: RecommendationParams = {
        seed_genres: phase.genres.slice(0, 5),
        target_energy: lerp(startProfile.energy, endProfile.energy, phase.t),
        target_valence: lerp(startProfile.valence, endProfile.valence, phase.t),
        target_danceability: lerp(startProfile.danceability, endProfile.danceability, phase.t),
        limit: 7,
      };

      const { tracks } = await getRecommendations(session.accessToken, params);
      for (const track of tracks) {
        if (!seenIds.has(track.id)) {
          seenIds.add(track.id);
          allTracks.push(track);
        }
      }
    }

    // 각 phase에서 5곡씩 선택하여 순서 유지
    const finalTracks = allTracks.slice(0, 15);

    const result = {
      tracks: finalTracks,
      startMood,
      endMood,
      startLabel: startProfile.label,
      endLabel: endProfile.label,
    };

    if (finalTracks.length > 0) {
      setCache(cacheKey, result, CACHE_TTL);
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("[mood-flow] error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
