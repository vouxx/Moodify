import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken || !session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, description, isPublic } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }

    const res = await spotifyFetch(`${SPOTIFY_API}/users/${session.user.id}/playlists`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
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
