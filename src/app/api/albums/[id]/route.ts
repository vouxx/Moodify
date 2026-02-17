import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { extractTrack } from "@/lib/spotify";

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
    const res = await fetch(`${SPOTIFY_API}/albums/${id}`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch album" }, { status: res.status });
    }

    const data = await res.json();

    // 앨범 트랙에는 album 정보가 빠져있으므로 직접 주입
    const albumInfo = {
      id: data.id,
      name: data.name,
      images: data.images ?? [],
    };

    const tracks = (data.tracks?.items ?? []).map((item: any) => {
      const t = { ...item, album: albumInfo };
      return extractTrack(t);
    }).filter(Boolean);

    const totalDurationMs = tracks.reduce((sum: number, t: any) => sum + t.duration_ms, 0);

    const album = {
      id: data.id,
      name: data.name,
      images: data.images ?? [],
      artists: (data.artists ?? []).map((a: any) => ({ id: a.id, name: a.name })),
      release_date: data.release_date ?? "",
      total_tracks: data.total_tracks ?? tracks.length,
      totalDurationMs,
      label: data.label ?? "",
      copyrights: data.copyrights ?? [],
    };

    return NextResponse.json({ album, tracks });
  } catch (err) {
    console.error("[albums] Error:", err);
    return NextResponse.json({ error: "Failed to fetch album" }, { status: 500 });
  }
}
