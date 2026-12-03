import { NextRequest, NextResponse } from "next/server";
import { markPlaylistsDirty } from "@/lib/playlistDirty";
import { getAuthToken } from "@/lib/getAuthToken";
import { invalidateCache } from "@/lib/cache";
import { isSpotifyId } from "@/lib/validate";

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function DELETE(
  _req: NextRequest,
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
    // spotifyFetch 대신 직접 fetch (쿨다운에 의한 차단 방지)
    let res = await fetch(`${SPOTIFY_API}/playlists/${id}/followers`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${auth.accessToken}` },
    });

    // 429 시 Retry-After 대기 후 1회 재시도
    if (res.status === 429) {
      const retryAfter = Math.min(Number(res.headers.get("Retry-After")) || 3, 30);
      await new Promise((r) => setTimeout(r, retryAfter * 1000));
      res = await fetch(`${SPOTIFY_API}/playlists/${id}/followers`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${auth.accessToken}` },
      });
    }

    if (!res.ok) {
      console.error("[playlists/unfollow] Error:", res.status);
      return NextResponse.json({ error: "Failed" }, { status: res.status });
    }

    invalidateCache(`playlists:${auth.spotifyId}`);
    return await markPlaylistsDirty(NextResponse.json({ ok: true }));
  } catch (err) {
    console.error("[playlists/unfollow] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
