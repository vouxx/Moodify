import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch, extractTrack } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { getForYouBase } from "@/lib/forYouBase";
import { shuffle } from "@/lib/utils";
import type { SpotifyTrack } from "@/lib/spotify";
import type { ForYouSections, ForYouSectionWithTracks } from "@/types/forYou";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 2 * 60 * 60 * 1000; // 2시간

function formatLabel(genre: string): string {
  return genre.split(/[\s-]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function getSeasonConfig(month: number) {
  if (month >= 2 && month <= 4) return { season: "spring", label: "봄에 듣기 좋은", genres: ["indie-pop", "acoustic", "folk", "bossa-nova"] };
  if (month >= 5 && month <= 7) return { season: "summer", label: "여름에 듣기 좋은", genres: ["tropical", "reggaeton", "dance-pop", "surf"] };
  if (month >= 8 && month <= 10) return { season: "autumn", label: "가을에 듣기 좋은", genres: ["indie", "singer-songwriter", "jazz", "soul"] };
  return { season: "winter", label: "겨울에 듣기 좋은", genres: ["acoustic", "piano", "ambient", "classical"] };
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const email = session.user?.email ?? "";
  const cacheKey = `for-you-sections:${email}`;
  const cached = getCache<ForYouSections>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const base = await getForYouBase(session.accessToken, email);
    const headers = { Authorization: `Bearer ${session.accessToken}` };
    const recentIdSet = new Set(base.recentIds);

    // 장르/아티스트 섹션 트랙 검색
    const searchResults = new Map<string, SpotifyTrack[]>();
    let sectionKeys: { key: string; label: string; type: "genre" | "artist" }[] = [];

    // spotifyFetch 큐가 rate limit을 처리하므로 짧은 대기만
    await new Promise((r) => setTimeout(r, 500));

    // 상위 3개 장르만 검색 (API 호출 절감)
    const topGenres = base.sortedGenres.slice(0, 3);
    if (topGenres.length > 0) {
      sectionKeys = topGenres.map((g) => ({ key: g, label: formatLabel(g), type: "genre" as const }));

      // 장르별 검색 병렬 실행
      await Promise.all(
        topGenres.map(async (genre) => {
          const query = new URLSearchParams({ q: genre, type: "track", limit: "10", market: "KR" });
          const url = `${SPOTIFY_API}/search?${query}`;
          const res = await spotifyFetch(url, { headers });
          if (!res.ok) return;
          const data = await res.json();
          const tracks = (data.tracks?.items ?? []).map((item: any) => extractTrack(item)).filter(Boolean) as SpotifyTrack[];
          if (tracks.length > 0) searchResults.set(genre, tracks);
        })
      );
    }

    // 장르 결과 부족 시 아티스트 기반
    const totalFound = [...searchResults.values()].reduce((s, t) => s + t.length, 0);
    if (totalFound < 10 && base.topArtists.length > 0) {
      const artistsForSections = base.topArtists.slice(0, 5);
      sectionKeys = artistsForSections.map((a) => ({ key: a.id, label: a.name, type: "artist" as const }));
      await Promise.all(
        artistsForSections.map(async (artist) => {
          const q = artist.name.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
          if (!q) return;
          const query = new URLSearchParams({ q, type: "track", limit: "10", market: "KR" });
          const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
          if (!res.ok) return;
          const data = await res.json();
          const tracks = (data.tracks?.items ?? []).map((item: any) => extractTrack(item)).filter(Boolean) as SpotifyTrack[];
          if (tracks.length > 0) searchResults.set(artist.id, tracks);
        })
      );
    }

    // 모든 추가 섹션 병렬 실행
    const [hiddenGemsResult, similarResult, seasonalResult] = await Promise.all([
      // 숨겨진 보석: 장르 검색 결과에서 인기도 낮은 순으로 추출
      (async (): Promise<SpotifyTrack[]> => {
        const allTracks: SpotifyTrack[] = [];
        const seen = new Set<string>(recentIdSet);
        for (const tracks of searchResults.values()) {
          for (const track of tracks) {
            if (!seen.has(track.id)) { seen.add(track.id); allTracks.push(track); }
          }
        }
        // 인기도 낮은 순 정렬 (undefined → 50으로 취급)
        allTracks.sort((a, b) => (a.popularity ?? 50) - (b.popularity ?? 50));
        return allTracks.slice(0, 10);
      })(),

      // 이 곡이 좋았다면
      (async () => {
        if (base.recentTracks.length === 0) return null;
        const basedOn = base.recentTracks[0];
        const artistName = basedOn.artists[0]?.name ?? "";
        const q = artistName.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
        if (!q) return null;
        // artist: 필터 대신 일반 검색
        const query = new URLSearchParams({ q, type: "track", limit: "10", market: "KR" });
        const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
        if (!res.ok) return null;
        const data = await res.json();
        const similar = (data.tracks?.items ?? [])
          .map((item: any) => extractTrack(item))
          .filter((t: SpotifyTrack | null) => t && t.id !== basedOn.id) as SpotifyTrack[];
        return similar.length > 0 ? { basedOn, tracks: shuffle(similar).slice(0, 10) } : null;
      })(),

      // 계절 추천: 개별 장르 검색
      (async () => {
        const config = getSeasonConfig(new Date().getMonth());
        const tracks: SpotifyTrack[] = [];
        const seen = new Set<string>(recentIdSet);
        // 1개 장르만 검색 (API 호출 절감)
        for (const genre of config.genres.slice(0, 1)) {
          const query = new URLSearchParams({ q: genre, type: "track", limit: "10", market: "KR" });
          const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
          if (!res.ok) continue;
          const data = await res.json();
          for (const item of data.tracks?.items ?? []) {
            const track = extractTrack(item);
            if (track && !seen.has(track.id)) { seen.add(track.id); tracks.push(track); }
          }
        }
        return tracks.length > 0 ? { season: config.season, label: config.label, tracks: shuffle(tracks).slice(0, 10) } : null;
      })(),
    ]);

    // 장르 섹션 조합
    const genreSections: ForYouSectionWithTracks[] = sectionKeys
      .map(({ key, label, type }) => ({
        section: { type, name: key, label, query: type === "genre" ? `"${key}"` : `artist:${label}` },
        tracks: shuffle(searchResults.get(key) ?? []),
      }))
      .filter((s) => s.tracks.length > 0);

    // recommendations
    const recTrackMap = new Map<string, SpotifyTrack>();
    for (const tracks of searchResults.values()) {
      for (const track of tracks) {
        if (!recentIdSet.has(track.id) && !recTrackMap.has(track.id)) recTrackMap.set(track.id, track);
      }
    }

    const result: ForYouSections = {
      genreSections,
      recommendations: shuffle([...recTrackMap.values()]).slice(0, 10),
      hiddenGems: hiddenGemsResult,
      similarTracks: similarResult,
      seasonalTracks: seasonalResult,
    };

    // 데이터가 있을 때만 캐시 (429로 빈 결과면 다음에 재시도)
    const hasData = genreSections.length > 0 || result.recommendations.length > 0 || result.hiddenGems.length > 0;
    if (hasData) {
      setCache(cacheKey, result, CACHE_TTL);
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("[for-you/sections]", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
