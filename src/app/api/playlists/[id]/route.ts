import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import type { SpotifyTrack } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";

function extractTrack(item: any): (SpotifyTrack & { added_at?: string }) | null {
  // Spotify 응답 형태: { track: {...} } 또는 개발 모드 { item: {...} }
  const track = item?.track ?? item?.item ?? item;
  if (!track?.id || !track?.uri || !track?.name || track.is_local) return null;

  return {
    id: track.id,
    name: track.name,
    artists: (track.artists ?? []).map((a: any) => ({
      id: a.id,
      name: a.name,
    })),
    album: {
      id: track.album?.id ?? "",
      name: track.album?.name ?? "",
      images: track.album?.images ?? [],
    },
    duration_ms: track.duration_ms ?? 0,
    preview_url: track.preview_url ?? null,
    uri: track.uri,
    external_urls: track.external_urls ?? {},
    added_at: item?.added_at,
  };
}

function findItemsArray(data: any): any[] {
  // 1) 표준: data.tracks.items
  if (Array.isArray(data.tracks?.items)) return data.tracks.items;
  // 2) 개발 모드 변형: data.items가 페이지네이션 객체 { items: [...], next, total, ... }
  if (data.items && !Array.isArray(data.items) && Array.isArray(data.items.items)) return data.items.items;
  // 3) data.items가 직접 배열
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const headers = { Authorization: `Bearer ${session.accessToken}` };

  let playlistRes = await fetch(`${SPOTIFY_API}/playlists/${id}`, {
    headers,
  });

  // 429 레이트 리밋 시: 5초 이하면 재시도, 아니면 바로 에러 반환
  if (playlistRes.status === 429) {
    const retryAfter = Number(playlistRes.headers.get("Retry-After") || "2");
    if (retryAfter <= 5) {
      await new Promise((r) => setTimeout(r, retryAfter * 1000));
      playlistRes = await fetch(`${SPOTIFY_API}/playlists/${id}`, { headers });
    }
  }

  if (!playlistRes.ok) {
    const msg = playlistRes.status === 429
      ? "요청이 너무 많습니다. 잠시 후 다시 시도해주세요."
      : "플레이리스트를 불러올 수 없습니다";
    return NextResponse.json({ error: msg }, { status: playlistRes.status });
  }

  const data = await playlistRes.json();

  const rawItems = findItemsArray(data);

  const tracks = rawItems
    .map(extractTrack)
    .filter((t): t is SpotifyTrack & { added_at?: string } => t !== null);

  const totalDurationMs = tracks.reduce((sum, t) => sum + t.duration_ms, 0);

  const playlist = {
    id: data.id,
    name: data.name,
    description: data.description,
    images: data.images ?? [],
    owner: {
      id: data.owner?.id,
      display_name: data.owner?.display_name,
    },
    tracksTotal: data.tracks?.total ?? data.items?.total ?? tracks.length,
    totalDurationMs,
    followers: data.followers?.total ?? 0,
  };

  return NextResponse.json({ playlist, tracks });
}
