import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { spotifyFetch } from "@/lib/spotify";
import { invalidateCache } from "@/lib/cache";
import { markPlaylistsDirty } from "@/lib/playlistDirty";
import { isSpotifyId, isSpotifyTrackUri } from "@/lib/validate";

const MAX_URIS = 100; // Spotify 요청당 최대 개수

function isValidUris(uris: unknown): uris is string[] {
  return Array.isArray(uris) && uris.length > 0 && uris.length <= MAX_URIS && uris.every(isSpotifyTrackUri);
}

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isSpotifyId(id)) {
    return NextResponse.json({ error: "Invalid playlist id" }, { status: 400 });
  }

  try {
    const { uris } = await req.json();

    if (!isValidUris(uris)) {
      return NextResponse.json({ error: "URIs required" }, { status: 400 });
    }

    const res = await spotifyFetch(`${SPOTIFY_API}/playlists/${id}/items`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ uris }),
    });

    if (!res.ok) {
      console.error("[playlists/tracks] POST error:", res.status);
      return NextResponse.json({ error: "Failed" }, { status: res.status });
    }

    // 곡 목록·곡 수가 바뀌었으므로 이 인스턴스의 캐시를 비운다
    invalidateCache(`playlist:${auth.spotifyId}:${id}`);
    invalidateCache(`playlists:${auth.spotifyId}`);

    return await markPlaylistsDirty(NextResponse.json({ ok: true }), id);
  } catch (err) {
    console.error("[playlists/tracks] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isSpotifyId(id)) {
    return NextResponse.json({ error: "Invalid playlist id" }, { status: 400 });
  }

  try {
    const { uris } = await req.json();

    if (!isValidUris(uris)) {
      return NextResponse.json({ error: "URIs required" }, { status: 400 });
    }

    const res = await spotifyFetch(`${SPOTIFY_API}/playlists/${id}/items`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tracks: uris.map((uri: string) => ({ uri })),
      }),
    });

    if (!res.ok) {
      console.error("[playlists/tracks] DELETE error:", res.status);
      return NextResponse.json({ error: "Failed" }, { status: res.status });
    }

    // 곡 목록·곡 수가 바뀌었으므로 이 인스턴스의 캐시를 비운다
    invalidateCache(`playlist:${auth.spotifyId}:${id}`);
    invalidateCache(`playlists:${auth.spotifyId}`);

    return await markPlaylistsDirty(NextResponse.json({ ok: true }), id);
  } catch (err) {
    console.error("[playlists/tracks] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
