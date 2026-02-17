import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const res = await fetch(`${SPOTIFY_API}/audio-features/${id}`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    // API가 deprecated되었거나 접근 불가한 경우 graceful fallback
    if (!res.ok) {
      return NextResponse.json({ tempo: null, energy: null });
    }

    const data = await res.json();
    return NextResponse.json({
      tempo: data.tempo ?? null,
      energy: data.energy ?? null,
      danceability: data.danceability ?? null,
      valence: data.valence ?? null,
    });
  } catch {
    return NextResponse.json({ tempo: null, energy: null });
  }
}
