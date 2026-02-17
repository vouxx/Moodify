import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const { uris } = await req.json();

    if (!uris?.length) {
      return NextResponse.json({ error: "URIs required" }, { status: 400 });
    }

    const res = await spotifyFetch(`${SPOTIFY_API}/playlists/${id}/tracks`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ uris }),
    });

    if (!res.ok) {
      console.error("[playlists/tracks] POST error:", res.status);
      return NextResponse.json({ error: "Failed" }, { status: res.status });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[playlists/tracks] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const { uris } = await req.json();

    const res = await spotifyFetch(`${SPOTIFY_API}/playlists/${id}/tracks`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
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

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[playlists/tracks] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
