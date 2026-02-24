import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch, extractTrack, enrichArtistGenres } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { getPlaylistFallback } from "@/lib/playlistFallback";
import { analyzeListeningPatterns } from "@/lib/listeningPatterns";
import { buildMoodFromGenres } from "@/lib/estimateMood";
import type { TasteReport, Badge } from "@/types/report";
import type { SpotifyTrack } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 30 * 60 * 1000; // 30분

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
    }

    // 장르가 비어있으면 enrichArtistGenres로 보충 (batch → search fallback)
    await enrichArtistGenres(topArtists, headers, 10);

    // 장르 집계
    for (const artist of topArtists) {
      for (const genre of artist.genres) {
        genreCount.set(genre, (genreCount.get(genre) ?? 0) + 1);
      }
    }

    // 여전히 장르 부족하면 플레이리스트에서 보충
    const artistsWithGenres = topArtists.filter((a) => a.genres.length > 0);
    if (artistsWithGenres.length < 5) {
      const fallback = await getPlaylistFallback(session.accessToken, session.user?.email ?? "");
      if (fallback) {
        // 기존 아티스트의 빈 장르 업데이트
        const fallbackMap = new Map(fallback.artists.map((a) => [a.id, a.genres]));
        for (const artist of topArtists) {
          if (artist.genres.length === 0 && fallbackMap.has(artist.id)) {
            artist.genres = fallbackMap.get(artist.id)!;
            for (const genre of artist.genres) {
              genreCount.set(genre, (genreCount.get(genre) ?? 0) + 1);
            }
          }
        }
        // 새 아티스트 추가
        const existingIds = new Set(topArtists.map((a) => a.id));
        for (const a of fallback.artists) {
          if (!existingIds.has(a.id) && a.genres.length > 0) {
            topArtists.push({ id: a.id, name: a.name, image: undefined, genres: a.genres });
            existingIds.add(a.id);
            for (const genre of a.genres) {
              genreCount.set(genre, (genreCount.get(genre) ?? 0) + 1);
            }
          }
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
    }

    // 트랙 부족하면 플레이리스트에서 보충
    if (topTracks.length < 10) {
      const fallback = await getPlaylistFallback(session.accessToken, session.user?.email ?? "");
      if (fallback) {
        const existingIds = new Set(topTracks.map((t) => t.id));
        for (const t of fallback.tracks) {
          if (!existingIds.has(t.id)) {
            topTracks.push(t);
            existingIds.add(t.id);
          }
          if (topTracks.length >= 50) break;
        }
      }
    }

    if (topTracks.length > 0) {
      const pops = topTracks.map((t) => t.popularity ?? 50);
      avgPopularity = Math.round(pops.reduce((a, b) => a + b, 0) / pops.length);
    }

    // 최근 재생 → 리스닝 패턴 + 클라이언트용 트랙 데이터
    let listeningPatterns = null;
    const recentTracksForClient: { id: string; duration_ms: number; artists: { id: string; name: string }[]; played_at?: string }[] = [];
    if (recentRes.ok) {
      const data = await recentRes.json();
      const seen = new Set<string>();
      const recentTracks: { played_at?: string; artists?: { id: string; name: string }[] }[] = [];
      for (const item of data.items ?? []) {
        const track = extractTrack(item);
        if (track && !seen.has(track.id)) {
          seen.add(track.id);
          recentTracks.push({ played_at: item.played_at, artists: track.artists });
          recentTracksForClient.push({
            id: track.id,
            duration_ms: track.duration_ms,
            artists: track.artists,
            played_at: item.played_at,
          });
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

    const fullResponse = { ...result, recentTracks: recentTracksForClient };
    setCache(cacheKey, fullResponse, CACHE_TTL);
    return NextResponse.json(fullResponse);
  } catch (err) {
    console.error("[report] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
