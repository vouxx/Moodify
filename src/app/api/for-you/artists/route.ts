import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch, extractTrack } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { getForYouBase } from "@/lib/forYouBase";
import clientPromise from "@/lib/mongodb";
import type { SpotifyTrack } from "@/lib/spotify";
import type { ForYouArtists, RelatedArtist, NewRelease } from "@/types/forYou";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 2 * 60 * 60 * 1000; // 2시간

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const email = session.user?.email ?? "";
  const cacheKey = `for-you-artists:${email}`;
  const cached = getCache<ForYouArtists>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const base = await getForYouBase(session.accessToken, email);
    const headers = { Authorization: `Bearer ${session.accessToken}` };
    const topIds = new Set(base.topArtists.map((a) => a.id));

    // 블랙리스트 아티스트 조회
    let blacklistedArtistIds = new Set<string>();
    try {
      const client = await clientPromise;
      const prefs = await client.db("moodify").collection("user_preferences").findOne(
        { spotifyId: session.user?.id },
        { projection: { "blacklist.artists": 1 } }
      );
      const blockedArtists: { id: string }[] = prefs?.blacklist?.artists ?? [];
      blacklistedArtistIds = new Set(blockedArtists.map((a) => a.id));
    } catch {}
    // topIds + 블랙리스트 합치기
    const excludeIds = new Set([...topIds, ...blacklistedArtistIds]);

    // 관련 아티스트 + 신곡 병렬 실행
    const [relatedResult, newReleasesResult] = await Promise.all([
      // 관련 아티스트
      (async (): Promise<RelatedArtist[]> => {
        let related: RelatedArtist[] = [];
        const seeds = base.topArtists.slice(0, 2);

        // 아티스트 검색 병렬
        const searchResults = await Promise.all(
          seeds.map(async (seed) => {
            const q = seed.name.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
            if (!q) return [];
            const query = new URLSearchParams({ q, type: "artist", limit: "8", market: "KR" });
            const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
            if (!res.ok) return [];
            const data = await res.json();
            return (data.artists?.items ?? []) as any[];
          })
        );

        for (const artists of searchResults) {
          for (const a of artists) {
            if (!excludeIds.has(a.id) && !related.some((r) => r.id === a.id)) {
              related.push({ id: a.id, name: a.name, images: a.images ?? [], genres: a.genres ?? [] });
            }
            if (related.length >= 12) break;
          }
          if (related.length >= 12) break;
        }
        related = related.slice(0, 12);

        // 상위 3명 트랙 병렬 (API 호출 절감)
        const top3 = related.slice(0, 3);
        const trackResults = await Promise.all(
          top3.map(async (artist) => {
            const q = artist.name.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
            if (!q) return null;
            const query = new URLSearchParams({ q, type: "track", limit: "5", market: "KR" });
            const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
            if (!res.ok) return null;
            const data = await res.json();
            return (data.tracks?.items ?? []).map((item: any) => extractTrack(item)).filter(Boolean) as SpotifyTrack[];
          })
        );
        for (let i = 0; i < top3.length; i++) {
          if (trackResults[i]) related[i] = { ...related[i], topTracks: trackResults[i]!.slice(0, 5) };
        }
        return related;
      })(),

      // 신곡 (Search API 사용 — /artists/{id}/albums는 429 반환)
      (async (): Promise<NewRelease[]> => {
        const releases: NewRelease[] = [];
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const nrArtists = base.topArtists.slice(0, 3);

        const albumResults = await Promise.all(
          nrArtists.map(async (artist) => {
            const q = artist.name.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
            if (!q) return { artist, albums: [] };
            const query = new URLSearchParams({ q, type: "album", limit: "5", market: "KR" });
            const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, { headers });
            if (!res.ok) return { artist, albums: [] };
            const data = await res.json();
            return { artist, albums: (data.albums?.items ?? []).filter((a: any) => a.release_date >= thirtyDaysAgo) };
          })
        );

        const trackFetches: Promise<NewRelease | null>[] = [];
        for (const { artist, albums } of albumResults) {
          for (const album of albums) {
            if (releases.length + trackFetches.length >= 3) break;
            trackFetches.push(
              spotifyFetch(`${SPOTIFY_API}/albums/${album.id}/tracks?limit=5&market=KR`, { headers })
                .then(async (r) => {
                  let albumTracks: SpotifyTrack[] = [];
                  if (r.ok) {
                    const d = await r.json();
                    albumTracks = (d.items ?? []).map((t: any) => ({
                      id: t.id, name: t.name,
                      artists: (t.artists ?? []).map((a: any) => ({ id: a.id, name: a.name })),
                      album: { id: album.id, name: album.name, images: album.images ?? [] },
                      duration_ms: t.duration_ms ?? 0,
                      preview_url: t.preview_url ?? null,
                      uri: t.uri,
                      external_urls: t.external_urls ?? {},
                      popularity: t.popularity ?? undefined,
                    }));
                  }
                  return {
                    albumId: album.id, albumName: album.name,
                    albumImage: album.images?.[0]?.url,
                    releaseDate: album.release_date,
                    artistName: artist.name, artistId: artist.id,
                    tracks: albumTracks,
                  };
                })
                .catch(() => null)
            );
          }
        }
        const results = await Promise.all(trackFetches);
        for (const r of results) if (r) releases.push(r);
        return releases.slice(0, 3);
      })(),
    ]);

    const result: ForYouArtists = {
      relatedArtists: relatedResult,
      newReleases: newReleasesResult,
    };

    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[for-you/artists]", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
