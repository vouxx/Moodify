import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch, extractTrack } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { analyzeListeningPatterns } from "@/lib/listeningPatterns";
import { buildMoodFromGenres } from "@/lib/estimateMood";
import type { TasteReport, Badge } from "@/types/report";
import type { SpotifyTrack } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 10 * 60 * 1000; // 10분

function formatGenre(genre: string): string {
  return genre
    .split(/[\s-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `report:${session.user?.email}`;
  const cached = getCache<TasteReport>(cacheKey);
  if (cached) return NextResponse.json(cached);

  const headers = { Authorization: `Bearer ${session.accessToken}` };

  try {
    // 병렬 fetch
    const [artistsRes, tracksRes, recentRes] = await Promise.all([
      spotifyFetch(`${SPOTIFY_API}/me/top/artists?limit=50&time_range=long_term`, { headers }),
      spotifyFetch(`${SPOTIFY_API}/me/top/tracks?limit=50&time_range=long_term`, { headers }),
      spotifyFetch(`${SPOTIFY_API}/me/player/recently-played?limit=50`, { headers }),
    ]);

    // 아티스트 처리
    let topArtists: { id: string; name: string; image?: string; genres: string[] }[] = [];
    const genreCount = new Map<string, number>();

    if (artistsRes.ok) {
      const data = await artistsRes.json();
      topArtists = (data.items ?? []).map((a: any) => ({
        id: a.id,
        name: a.name,
        image: a.images?.[0]?.url,
        genres: a.genres ?? [],
      }));
      for (const artist of topArtists) {
        for (const genre of artist.genres) {
          genreCount.set(genre, (genreCount.get(genre) ?? 0) + 1);
        }
      }
    }

    // 트랙 처리
    let topTracks: SpotifyTrack[] = [];
    let avgPopularity = 0;

    if (tracksRes.ok) {
      const data = await tracksRes.json();
      topTracks = (data.items ?? [])
        .map((item: any) => extractTrack(item))
        .filter(Boolean) as SpotifyTrack[];

      const pops = topTracks.map((t) => t.popularity ?? 50);
      avgPopularity = pops.length > 0
        ? Math.round(pops.reduce((a, b) => a + b, 0) / pops.length)
        : 50;
    }

    // 최근 재생 → 리스닝 패턴
    let listeningPatterns = null;
    if (recentRes.ok) {
      const data = await recentRes.json();
      const seen = new Set<string>();
      const recentTracks: { played_at?: string; artists?: { id: string; name: string }[] }[] = [];
      for (const item of data.items ?? []) {
        const track = extractTrack(item);
        if (track && !seen.has(track.id)) {
          seen.add(track.id);
          recentTracks.push({ played_at: item.played_at, artists: track.artists });
        }
      }
      const artistGenreMap = new Map<string, string[]>();
      for (const artist of topArtists) {
        artistGenreMap.set(artist.id, artist.genres);
      }
      listeningPatterns = analyzeListeningPatterns(recentTracks, artistGenreMap);
    }

    // 무드 추정 (아티스트 장르 기반)
    let moodDistribution: { mood: string; label: string; count: number }[] = [];
    let topMood: { mood: string; label: string } | undefined;

    if (topArtists.length > 0) {
      moodDistribution = buildMoodFromGenres(topArtists);
      if (moodDistribution.length > 0) {
        topMood = { mood: moodDistribution[0].mood, label: moodDistribution[0].label };
      }
    }

    // 장르 분포
    const totalGenreSlots = topArtists.reduce((s, a) => s + a.genres.length, 0) || 1;
    const sortedGenres = [...genreCount.entries()].sort((a, b) => b[1] - a[1]);
    const topGenres = sortedGenres.slice(0, 10).map(([genre, count]) => ({
      genre: formatGenre(genre),
      count,
      percentage: Math.round((count / totalGenreSlots) * 100),
    }));

    const uniqueGenreCount = genreCount.size;
    const genreDiversityScore = Math.min(100, Math.round((uniqueGenreCount / 30) * 100));
    const mainstreamScore = avgPopularity;

    // 취향 설명 생성
    const topGenreLabel = topGenres[0]?.genre ?? "음악";
    const listenerType = mainstreamScore > 60 ? "트렌디한" : mainstreamScore > 35 ? "균형 잡힌" : "인디";
    const tasteDescription = `${topGenreLabel}을 사랑하는 ${listenerType} 리스너`;

    // 뱃지 계산
    const badges: Badge[] = [
      {
        id: "explorer",
        title: "장르 탐험가",
        description: "10개 이상의 장르를 즐겨 듣는 당신!",
        unlocked: uniqueGenreCount >= 10,
      },
      {
        id: "gem-hunter",
        title: "숨은 보석 사냥꾼",
        description: "남들이 모르는 좋은 곡을 알아보는 눈",
        unlocked: avgPopularity < 35,
      },
      {
        id: "trendsetter",
        title: "트렌드세터",
        description: "인기곡을 사랑하는 당신",
        unlocked: avgPopularity > 70,
      },
      {
        id: "night-owl",
        title: "올빼미 리스너",
        description: "밤에 가장 많이 듣는 야행성",
        unlocked: listeningPatterns?.peakPeriod.key === "night" || listeningPatterns?.peakPeriod.key === "dawn",
      },
      {
        id: "morning-person",
        title: "아침형 리스너",
        description: "아침에 음악으로 시작하는 하루",
        unlocked: listeningPatterns?.peakPeriod.key === "morning",
      },
      {
        id: "mood-master",
        title: "무드 마스터",
        description: "다양한 무드의 음악을 즐기는 당신",
        unlocked: moodDistribution.length >= 5,
      },
    ];

    const result: TasteReport = {
      topGenres,
      genreDiversityScore,
      genreCount: uniqueGenreCount,
      topArtists: topArtists.slice(0, 10),
      artistCount: topArtists.length,
      topTracks: topTracks.slice(0, 10),
      avgPopularity,
      mainstreamScore,
      moodDistribution: moodDistribution.length > 0 ? moodDistribution : undefined,
      topMood,
      listeningPatterns,
      tasteDescription,
      badges,
    };

    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[report] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
