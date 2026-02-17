import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const { name, description } = await req.json();

    const body: Record<string, string> = {};
    if (name !== undefined) body.name = name;
    if (description !== undefined) body.description = description;

    const res = await spotifyFetch(`${SPOTIFY_API}/playlists/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      console.error("[playlists/edit] Error:", res.status);
      return NextResponse.json({ error: "Failed" }, { status: res.status });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[playlists/edit] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
