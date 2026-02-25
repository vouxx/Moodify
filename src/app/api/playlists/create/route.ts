import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { spotifyFetch } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function POST(req: NextRequest) {
  const auth = await getAuthToken();
  if (!auth?.accessToken || !auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, description, isPublic } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }

    const res = await spotifyFetch(`${SPOTIFY_API}/users/${auth.spotifyId}/playlists`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim(),
        description: description?.trim() || "",
        public: isPublic ?? false,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("[playlists/create] Error:", res.status, err);
      return NextResponse.json({ error: "Failed to create" }, { status: res.status });
    }

    const playlist = await res.json();
    return NextResponse.json({
      id: playlist.id,
      name: playlist.name,
      description: playlist.description,
    });
  } catch (err) {
    console.error("[playlists/create] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
