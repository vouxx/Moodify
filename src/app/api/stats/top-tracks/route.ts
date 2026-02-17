import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { extractTrack } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const timeRange = req.nextUrl.searchParams.get("time_range") || "medium_term";
  const limit = req.nextUrl.searchParams.get("limit") || "50";

  try {
    const res = await fetch(
      `${SPOTIFY_API}/me/top/tracks?time_range=${timeRange}&limit=${limit}`,
      { headers: { Authorization: `Bearer ${session.accessToken}` } }
    );

    if (!res.ok) {
      return NextResponse.json({ error: "Failed" }, { status: res.status });
    }

    const data = await res.json();
    const tracks = (data.items ?? [])
      .map((item: any) => extractTrack(item))
      .filter(Boolean);

    return NextResponse.json({ tracks });
  } catch (err) {
    console.error("[stats/top-tracks] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
