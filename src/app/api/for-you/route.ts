import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch, extractTrack } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { shuffle } from "@/lib/utils";
import type { SpotifyTrack } from "@/lib/spotify";
import type { ForYouData, ForYouSectionWithTracks } from "@/types/forYou";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 5 * 60 * 1000; // 5분

function formatLabel(genre: string): string {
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

  const cacheKey = `for-you:${session.user?.email}`;
  const cached = getCache<ForYouData>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  const headers = { Authorization: `Bearer ${session.accessToken}` };

  try {
    // Step 1: 두 기본 호출 (spotifyFetch 큐에서 순차 실행됨)
    const [recentRes, topArtistsRes] = await Promise.all([
      spotifyFetch(`${SPOTIFY_API}/me/player/recently-played?limit=20`, { headers }),
      spotifyFetch(`${SPOTIFY_API}/me/top/artists?limit=20&time_range=medium_term`, { headers }),
    ]);

    // Step 2: recently-played 처리
    let recentTracks: (SpotifyTrack & { played_at?: string })[] = [];
    if (recentRes.ok) {
      const recentData = await recentRes.json();
      const seen = new Set<string>();
      for (const item of recentData.items ?? []) {
        const track = extractTrack(item);
        if (track && !seen.has(track.id)) {
          seen.add(track.id);
          recentTracks.push({ ...track, played_at: item.played_at });
        }
      }
    }

    // Step 3: top artists에서 장르 추출 (추가 API 호출 없음!)
    let topArtists: { id: string; genres?: string[] }[] = [];
    const genreCount = new Map<string, number>();

    if (topArtistsRes.ok) {
      const topData = await topArtistsRes.json();
      topArtists = topData.items ?? [];
      for (const artist of topArtists) {
        for (const genre of artist.genres ?? []) {
          genreCount.set(genre, (genreCount.get(genre) ?? 0) + 1);
        }
      }
    }

    const sortedGenres = [...genreCount.entries()]
      .sort((a, b) => b[1] - a[1]);

    // 장르 섹션용 상위 5개
    const sectionGenres = sortedGenres.slice(0, 5).map(([g]) => g);

    // 추천용: 최근 재생 아티스트와 겹치는 장르 우선
    const recentArtistIds = new Set(
      recentTracks.flatMap((t) => t.artists.map((a) => a.id))
    );
    const recentGenreCount = new Map<string, number>();
    for (const artist of topArtists) {
      if (recentArtistIds.has(artist.id)) {
        for (const g of artist.genres ?? []) {
          recentGenreCount.set(g, (recentGenreCount.get(g) ?? 0) + 1);
        }
      }
    }
    const recGenres = recentGenreCount.size > 0
      ? [...recentGenreCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g]) => g)
      : sortedGenres.slice(0, 3).map(([g]) => g);

    // Step 4: 장르를 2그룹으로 나눠 OR 결합 검색 (개별 검색 5-7회 → 2회로 축소)
    const allGenres = [...new Set([...sectionGenres, ...recGenres])];
    const mid = Math.ceil(allGenres.length / 2);
    const genreGroups = [allGenres.slice(0, mid), allGenres.slice(mid)].filter(g => g.length > 0);

    const searchResults = new Map<string, SpotifyTrack[]>();

    await Promise.all(
      genreGroups.map(async (group) => {
        const q = group.map((g) => `genre:${g}`).join(" OR ");
        const query = new URLSearchParams({
          q,
          type: "track",
          limit: "30",
          market: "KR",
        });
        const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
        if (!res.ok) return;
        const data = await res.json();
        const tracks = (data.tracks?.items ?? [])
          .map((item: any) => extractTrack(item))
          .filter(Boolean) as SpotifyTrack[];

        // 트랙을 장르별로 라운드로빈 분배
        for (let i = 0; i < tracks.length; i++) {
          const genre = group[i % group.length];
          if (!searchResults.has(genre)) searchResults.set(genre, []);
          searchResults.get(genre)!.push(tracks[i]);
        }
      })
    );

    // Step 5: 결과 분배

    // genreSections: 장르별 섹션 + 트랙
    const genreSections: ForYouSectionWithTracks[] = sectionGenres
      .map((name) => ({
        section: {
          type: "genre" as const,
          name,
          label: formatLabel(name),
          query: `genre:"${name}"`,
        },
        tracks: shuffle(searchResults.get(name) ?? []),
      }))
      .filter((s) => s.tracks.length > 0);

    // recommendations: 최근 재생곡 제외, 셔플
    const recentIds = new Set(recentTracks.map((t) => t.id));
    const recTrackMap = new Map<string, SpotifyTrack>();
    for (const genre of recGenres) {
      for (const track of searchResults.get(genre) ?? []) {
        if (!recentIds.has(track.id) && !recTrackMap.has(track.id)) {
          recTrackMap.set(track.id, track);
        }
      }
    }
    const recommendations = shuffle([...recTrackMap.values()]).slice(0, 10);

    const result: ForYouData = {
      recentlyPlayed: recentTracks,
      genreSections,
      recommendations,
      recommendationGenres: recGenres,
    };

    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[for-you] Error:", err);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
