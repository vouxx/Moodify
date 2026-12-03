import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { invalidateCache } from "@/lib/cache";
import { markPlaylistsDirty } from "@/lib/playlistDirty";

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function POST(req: NextRequest) {
  const auth = await getAuthToken();
  if (!auth?.accessToken || !auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, description, isPublic } = await req.json();

    if (typeof name !== "string" || !name.trim() || name.length > 200) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }
    if (description !== undefined && description !== null && (typeof description !== "string" || description.length > 1000)) {
      return NextResponse.json({ error: "Invalid description" }, { status: 400 });
    }

    const body = JSON.stringify({
      name: name.trim(),
      description: description?.trim() || "",
      public: isPublic === true,
    });
    const headers = {
      Authorization: `Bearer ${auth.accessToken}`,
      "Content-Type": "application/json",
    };

    // spotifyFetch 대신 직접 fetch (쿨다운 차단 방지)
    let res = await fetch(`${SPOTIFY_API}/me/playlists`, {
      method: "POST", headers, body,
    });

    // 429 시 Retry-After 대기 후 재시도 (사용자 액션이므로 최대 30초까지 대기)
    if (res.status === 429) {
      const retryAfter = Math.min(Number(res.headers.get("Retry-After")) || 3, 30);
      await new Promise((r) => setTimeout(r, retryAfter * 1000));
      res = await fetch(`${SPOTIFY_API}/me/playlists`, {
        method: "POST", headers, body,
      });
    }

    if (!res.ok) {
      const err = await res.text();
      console.error("[playlists/create] Error:", res.status, err);
      return NextResponse.json({ error: "Failed to create" }, { status: res.status });
    }

    const playlist = await res.json();
    invalidateCache(`playlists:${auth.spotifyId}`);
    return await markPlaylistsDirty(NextResponse.json({
      id: playlist.id,
      name: playlist.name,
      description: playlist.description,
    }));
  } catch (err) {
    console.error("[playlists/create] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
