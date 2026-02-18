import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch, extractTrack } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { shuffle } from "@/lib/utils";
import { analyzeListeningPatterns } from "@/lib/listeningPatterns";
import type { SpotifyTrack } from "@/lib/spotify";
import type { ForYouData, ForYouSectionWithTracks, RelatedArtist, NewRelease } from "@/types/forYou";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 5 * 60 * 1000; // 5분

function getSeasonConfig(month: number): { season: string; label: string; genres: string[] } | null {
  // 봄: 3-5, 여름: 6-8, 가을: 9-11, 겨울: 12-2
  if (month >= 2 && month <= 4) {
    return { season: "spring", label: "봄에 듣기 좋은", genres: ["indie-pop", "acoustic", "folk", "bossa-nova"] };
  }
  if (month >= 5 && month <= 7) {
    return { season: "summer", label: "여름에 듣기 좋은", genres: ["tropical", "reggaeton", "dance-pop", "surf"] };
  }
  if (month >= 8 && month <= 10) {
    return { season: "autumn", label: "가을에 듣기 좋은", genres: ["indie", "singer-songwriter", "jazz", "soul"] };
  }
  // 겨울: 11, 0, 1
  return { season: "winter", label: "겨울에 듣기 좋은", genres: ["acoustic", "piano", "ambient", "classical"] };
}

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
    // Step 1: 기본 데이터 가져오기
    const [recentRes, topArtistsRes, topTracksLongRes] = await Promise.all([
      spotifyFetch(`${SPOTIFY_API}/me/player/recently-played?limit=50`, { headers }),
      spotifyFetch(`${SPOTIFY_API}/me/top/artists?limit=20&time_range=medium_term`, { headers }),
      spotifyFetch(`${SPOTIFY_API}/me/top/tracks?limit=50&time_range=long_term`, { headers }),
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

    // Step 3: top artists 처리 + 장르 추출
    let topArtists: { id: string; name: string; genres: string[] }[] = [];
    const genreCount = new Map<string, number>();

    if (topArtistsRes.ok) {
      const topData = await topArtistsRes.json();
      topArtists = (topData.items ?? []).map((a: any) => ({
        id: a.id,
        name: a.name ?? "",
        genres: a.genres ?? [],
      }));

      // Dev mode에서 장르가 비어있으면 /artists?ids= 로 재조회
      const hasAnyGenres = topArtists.some((a) => a.genres.length > 0);
      if (!hasAnyGenres && topArtists.length > 0) {
        const ids = topArtists.map((a) => a.id).slice(0, 50);
        const batchRes = await spotifyFetch(
          `${SPOTIFY_API}/artists?ids=${ids.join(",")}`,
          { headers }
        );
        if (batchRes.ok) {
          const batchData = await batchRes.json();
          const genreMap = new Map<string, string[]>();
          for (const a of batchData.artists ?? []) {
            if (a?.genres?.length > 0) genreMap.set(a.id, a.genres);
          }
          if (genreMap.size > 0) {
            topArtists = topArtists.map((a) => ({
              ...a,
              genres: genreMap.get(a.id) ?? a.genres,
            }));
          }
        }
      }

      for (const artist of topArtists) {
        for (const genre of artist.genres) {
          genreCount.set(genre, (genreCount.get(genre) ?? 0) + 1);
        }
      }
    }

    const hasGenres = genreCount.size > 0;

    // Step 4: 섹션용 트랙 검색
    const searchResults = new Map<string, SpotifyTrack[]>();
    let sectionKeys: { key: string; label: string; type: "genre" | "artist" }[] = [];

    if (hasGenres) {
      // 장르 기반 섹션
      const sortedGenres = [...genreCount.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([g]) => g);
      sectionKeys = sortedGenres.map((g) => ({
        key: g,
        label: formatLabel(g),
        type: "genre" as const,
      }));

      const mid = Math.ceil(sortedGenres.length / 2);
      const groups = [sortedGenres.slice(0, mid), sortedGenres.slice(mid)].filter(g => g.length > 0);

      await Promise.all(
        groups.map(async (group) => {
          const q = group.map((g) => `genre:${g}`).join(" OR ");
          const query = new URLSearchParams({ q, type: "track", limit: "30", market: "KR" });
          const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
          if (!res.ok) return;
          const data = await res.json();
          const tracks = (data.tracks?.items ?? [])
            .map((item: any) => extractTrack(item))
            .filter(Boolean) as SpotifyTrack[];
          for (let i = 0; i < tracks.length; i++) {
            const genre = group[i % group.length];
            if (!searchResults.has(genre)) searchResults.set(genre, []);
            searchResults.get(genre)!.push(tracks[i]);
          }
        })
      );
    }

    // 장르 결과가 부족하면 아티스트 기반으로 섹션 구성
    const totalFound = [...searchResults.values()].reduce((s, t) => s + t.length, 0);
    if (totalFound < 10 && topArtists.length > 0) {
      const artistsForSections = topArtists.slice(0, 5);
      sectionKeys = artistsForSections.map((a) => ({
        key: a.id,
        label: a.name,
        type: "artist" as const,
      }));

      for (const artist of artistsForSections) {
        const q = artist.name.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
        if (!q) continue;
        const query = new URLSearchParams({ q, type: "track", limit: "10", market: "KR" });
        const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
        if (!res.ok) continue;
        const data = await res.json();
        const tracks = (data.tracks?.items ?? [])
          .map((item: any) => extractTrack(item))
          .filter(Boolean) as SpotifyTrack[];
        if (tracks.length > 0) {
          searchResults.set(artist.id, tracks);
        }
      }
    }

    // Step 5: 비슷한 아티스트 — top artists 기반으로 아티스트 검색
    let relatedArtists: RelatedArtist[] = [];
    const topIds = new Set(topArtists.map((a) => a.id));

    // top 3 아티스트 이름으로 아티스트 검색 → Spotify가 비슷한 아티스트도 반환
    const artistSearchSeeds = topArtists.slice(0, 3);
    for (const seed of artistSearchSeeds) {
      const q = seed.name.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
      if (!q) continue;
      const query = new URLSearchParams({ q, type: "artist", limit: "8", market: "KR" });
      const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
      if (!res.ok) continue;
      const data = await res.json();
      for (const a of data.artists?.items ?? []) {
        if (!topIds.has(a.id) && !relatedArtists.some((r) => r.id === a.id)) {
          relatedArtists.push({
            id: a.id,
            name: a.name,
            images: a.images ?? [],
            genres: a.genres ?? [],
          });
        }
      }
      if (relatedArtists.length >= 12) break;
    }
    relatedArtists = relatedArtists.slice(0, 12);

    // Step 5b: 관련 아티스트 상위 5명의 대표 트랙 검색
    const relatedWithTracks = Math.min(relatedArtists.length, 5);
    for (let i = 0; i < relatedWithTracks; i++) {
      const artist = relatedArtists[i];
      const q = artist.name.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
      if (!q) continue;
      const query = new URLSearchParams({ q: `artist:${q}`, type: "track", limit: "5", market: "KR" });
      const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
      if (!res.ok) continue;
      const data = await res.json();
      const tracks = (data.tracks?.items ?? [])
        .map((item: any) => extractTrack(item))
        .filter(Boolean) as SpotifyTrack[];
      relatedArtists[i] = { ...relatedArtists[i], topTracks: tracks.slice(0, 5) };
    }

    // Step 6: 결과 조합
    const genreSections: ForYouSectionWithTracks[] = sectionKeys
      .map(({ key, label, type }) => ({
        section: {
          type,
          name: key,
          label,
          query: type === "genre" ? `genre:"${key}"` : `artist:${label}`,
        },
        tracks: shuffle(searchResults.get(key) ?? []),
      }))
      .filter((s) => s.tracks.length > 0);

    // recommendations: 모든 검색 결과에서 최근 재생곡 제외
    const recentIds = new Set(recentTracks.map((t) => t.id));
    const recTrackMap = new Map<string, SpotifyTrack>();
    for (const tracks of searchResults.values()) {
      for (const track of tracks) {
        if (!recentIds.has(track.id) && !recTrackMap.has(track.id)) {
          recTrackMap.set(track.id, track);
        }
      }
    }
    const recommendations = shuffle([...recTrackMap.values()]).slice(0, 10);

    // Step 7: 숨겨진 보석 — 유저 탑 장르 기반 검색 (offset으로 덜 유명한 곡 탐색)
    const hiddenGemSet = new Set<string>([...recentIds, ...recTrackMap.keys()]);
    let hiddenGems: SpotifyTrack[] = [];
    const GEM_POPULARITY_MAX = 50;

    if (genreCount.size > 0) {
      const allGenres = [...genreCount.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([g]) => g);

      if (allGenres.length > 0) {
        const q = allGenres.map((g) => `genre:${g}`).join(" OR ");
        // offset=30으로 인기 상위를 건너뛰고 덜 유명한 곡 탐색
        const query = new URLSearchParams({ q, type: "track", limit: "50", market: "KR", offset: "30" });
        const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
        if (res.ok) {
          const data = await res.json();
          const allItems = (data.tracks?.items ?? []) as any[];
          for (const item of allItems) {
            const track = extractTrack(item);
            if (!track) continue;
            const pop = track.popularity ?? 100;
            if (pop > 0 && pop < GEM_POPULARITY_MAX && !hiddenGemSet.has(track.id)) {
              hiddenGemSet.add(track.id);
              hiddenGems.push(track);
            }
          }
        }
      }
    }

    // 기존 검색 결과에서도 보충
    if (hiddenGems.length < 10) {
      for (const tracks of searchResults.values()) {
        for (const track of tracks) {
          const pop = track.popularity ?? 100;
          if (pop > 0 && pop < GEM_POPULARITY_MAX && !hiddenGemSet.has(track.id)) {
            hiddenGemSet.add(track.id);
            hiddenGems.push(track);
          }
        }
      }
    }

    const shuffledGems = shuffle(hiddenGems).slice(0, 10);

    // Step 8: 시간대별 리스닝 패턴 분석
    const artistGenreMap = new Map<string, string[]>();
    for (const artist of topArtists) {
      artistGenreMap.set(artist.id, artist.genres);
    }
    const listeningPatterns = analyzeListeningPatterns(
      recentTracks.map((t) => ({ played_at: t.played_at, artists: t.artists })),
      artistGenreMap
    );

    // Step 9: 다시 들어볼까? — long_term 탑 트랙 중 최근 안 들은 곡
    let rediscover: SpotifyTrack[] = [];
    if (topTracksLongRes.ok) {
      const topTracksData = await topTracksLongRes.json();
      const topTrks = (topTracksData.items ?? [])
        .map((item: any) => extractTrack(item))
        .filter(Boolean) as SpotifyTrack[];
      rediscover = topTrks.filter((t) => !recentIds.has(t.id));
      rediscover = shuffle(rediscover).slice(0, 10);
    }

    // Step 10: 이 곡이 좋았다면 — 최근 재생 1위 트랙 기반 유사곡
    let similarTracks: ForYouData["similarTracks"] = null;
    if (recentTracks.length > 0) {
      const basedOn = recentTracks[0];
      const artistName = basedOn.artists[0]?.name ?? "";
      const q = artistName.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
      if (q) {
        const query = new URLSearchParams({ q: `artist:${q}`, type: "track", limit: "20", market: "KR" });
        const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
        if (res.ok) {
          const data = await res.json();
          const similar = (data.tracks?.items ?? [])
            .map((item: any) => extractTrack(item))
            .filter((t: SpotifyTrack | null) => t && t.id !== basedOn.id) as SpotifyTrack[];
          if (similar.length > 0) {
            similarTracks = { basedOn, tracks: shuffle(similar).slice(0, 10) };
          }
        }
      }
    }

    // Step 11: 좋아하는 아티스트 신곡 — 탑 아티스트 최근 릴리즈
    const newReleases: NewRelease[] = [];
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const nrArtists = topArtists.slice(0, 5);
    for (const artist of nrArtists) {
      const res = await spotifyFetch(
        `${SPOTIFY_API}/artists/${artist.id}/albums?include_groups=single,album&limit=5&market=KR`,
        { headers }
      );
      if (!res.ok) continue;
      const data = await res.json();
      for (const album of data.items ?? []) {
        if (album.release_date >= thirtyDaysAgo) {
          // 앨범의 트랙 가져오기
          const albumRes = await spotifyFetch(
            `${SPOTIFY_API}/albums/${album.id}/tracks?limit=5&market=KR`,
            { headers }
          );
          let albumTracks: SpotifyTrack[] = [];
          if (albumRes.ok) {
            const albumData = await albumRes.json();
            albumTracks = (albumData.items ?? []).map((t: any) => ({
              id: t.id,
              name: t.name,
              artists: (t.artists ?? []).map((a: any) => ({ id: a.id, name: a.name })),
              album: { id: album.id, name: album.name, images: album.images ?? [] },
              duration_ms: t.duration_ms ?? 0,
              preview_url: t.preview_url ?? null,
              uri: t.uri,
              external_urls: t.external_urls ?? {},
              popularity: t.popularity ?? undefined,
            }));
          }
          newReleases.push({
            albumId: album.id,
            albumName: album.name,
            albumImage: album.images?.[0]?.url,
            releaseDate: album.release_date,
            artistName: artist.name,
            artistId: artist.id,
            tracks: albumTracks,
          });
        }
      }
      if (newReleases.length >= 5) break;
    }

    // Step 12: 계절 추천
    const month = new Date().getMonth(); // 0-11
    const seasonConfig = getSeasonConfig(month);
    let seasonalTracks: ForYouData["seasonalTracks"] = null;
    if (seasonConfig) {
      const q = seasonConfig.genres.map((g) => `genre:${g}`).join(" OR ");
      const query = new URLSearchParams({ q, type: "track", limit: "20", market: "KR" });
      const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
      if (res.ok) {
        const data = await res.json();
        const tracks = (data.tracks?.items ?? [])
          .map((item: any) => extractTrack(item))
          .filter((t: SpotifyTrack | null) => t && !recentIds.has(t.id)) as SpotifyTrack[];
        if (tracks.length > 0) {
          seasonalTracks = {
            season: seasonConfig.season,
            label: seasonConfig.label,
            tracks: shuffle(tracks).slice(0, 10),
          };
        }
      }
    }

    const result: ForYouData = {
      recentlyPlayed: recentTracks,
      genreSections,
      recommendations,
      recommendationGenres: sectionKeys.slice(0, 3).map((s) => s.label),
      relatedArtists,
      hiddenGems: shuffledGems,
      listeningPatterns,
      rediscover,
      similarTracks,
      newReleases,
      seasonalTracks,
    };

    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[for-you] Error:", err);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
