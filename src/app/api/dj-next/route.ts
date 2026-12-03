import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { getCache, setCache } from "@/lib/cache";
import { isSpotifyId } from "@/lib/validate";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 60 * 1000; // 1분

export async function POST(req: NextRequest) {
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!Array.isArray(body?.seedTrackIds) && !Array.isArray(body?.seedArtistIds)) {
      return NextResponse.json({ error: "seedTrackIds 또는 seedArtistIds 필요" }, { status: 400 });
    }

    // Spotify URL 경로에 들어가는 값이므로 유효한 ID만 남긴다
    // (로컬 파일처럼 ID가 없는 트랙이 섞여 올 수 있어 400 대신 걸러냄)
    const seedTrackIds: string[] = (Array.isArray(body.seedTrackIds) ? body.seedTrackIds : [])
      .filter(isSpotifyId)
      .slice(0, 50);
    const seedArtistIds: string[] = (Array.isArray(body.seedArtistIds) ? body.seedArtistIds : [])
      .filter(isSpotifyId)
      .slice(0, 10);

    if (seedTrackIds.length === 0 && seedArtistIds.length === 0) {
      return NextResponse.json({ error: "유효한 seed ID 필요" }, { status: 400 });
    }

    const cacheKey = `dj:${seedTrackIds.join(",")}:${seedArtistIds.join(",")}`;
    const cached = getCache<any>(cacheKey);
    if (cached) return NextResponse.json(cached);

    const headers = { Authorization: `Bearer ${auth.accessToken}` };

    // 시드 아티스트의 관련 아티스트에서 트랙 검색
    const tracks: any[] = [];
    const seenIds = new Set<string>();

    // 전략 1: 시드 트랙 기반 — 동일 아티스트의 다른 트랙 검색
    if (seedArtistIds.length > 0) {
      for (const artistId of seedArtistIds.slice(0, 2)) {
        try {
          const res = await fetch(
            `${SPOTIFY_API}/artists/${artistId}/top-tracks?market=KR`,
            { headers }
          );
          if (res.ok) {
            const data = await res.json();
            for (const t of data.tracks ?? []) {
              if (!seenIds.has(t.id) && !seedTrackIds.includes(t.id)) {
                seenIds.add(t.id);
                tracks.push(mapTrack(t));
              }
            }
          }
          if (res.status === 429) break;
        } catch {}
      }
    }

    // 전략 2: 관련 아티스트의 인기 트랙
    if (tracks.length < 10 && seedArtistIds.length > 0) {
      try {
        const res = await fetch(
          `${SPOTIFY_API}/artists/${seedArtistIds[0]}/related-artists`,
          { headers }
        );
        if (res.ok) {
          const data = await res.json();
          const related = (data.artists ?? []).slice(0, 3);
          for (const ra of related) {
            try {
              const tr = await fetch(
                `${SPOTIFY_API}/artists/${ra.id}/top-tracks?market=KR`,
                { headers }
              );
              if (tr.ok) {
                const tData = await tr.json();
                for (const t of (tData.tracks ?? []).slice(0, 3)) {
                  if (!seenIds.has(t.id)) {
                    seenIds.add(t.id);
                    tracks.push(mapTrack(t));
                  }
                }
              }
              if (tr.status === 429) break;
            } catch {}
          }
        }
      } catch {}
    }

    // 셔플하고 10곡으로 제한
    const shuffled = tracks.sort(() => Math.random() - 0.5).slice(0, 10);

    const result = { tracks: shuffled };
    if (shuffled.length > 0) setCache(cacheKey, result, CACHE_TTL);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[dj-next] Error:", err);
    return NextResponse.json({ error: "DJ 추천 실패" }, { status: 500 });
  }
}

function mapTrack(item: any) {
  return {
    id: item.id,
    name: item.name,
    artists: (item.artists ?? []).map((a: any) => ({ id: a.id, name: a.name })),
    album: {
      id: item.album?.id ?? "",
      name: item.album?.name ?? "",
      images: item.album?.images ?? [],
    },
    duration_ms: item.duration_ms ?? 0,
    preview_url: item.preview_url ?? null,
    uri: item.uri,
    external_urls: item.external_urls ?? {},
    popularity: item.popularity,
  };
}
