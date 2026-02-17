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
  const headers = { Authorization: `Bearer ${session.accessToken}` };

  try {
    const [artistRes, topTracksRes, albumsRes] = await Promise.all([
      fetch(`${SPOTIFY_API}/artists/${id}`, { headers }),
      fetch(`${SPOTIFY_API}/artists/${id}/top-tracks?market=KR`, { headers }),
      fetch(`${SPOTIFY_API}/artists/${id}/albums?limit=20&include_groups=album,single`, { headers }),
    ]);

    if (!artistRes.ok) {
      return NextResponse.json({ error: "Failed to fetch artist" }, { status: artistRes.status });
    }

    const artistData = await artistRes.json();
    const artist = {
      id: artistData.id,
      name: artistData.name,
      images: artistData.images ?? [],
      genres: artistData.genres ?? [],
      followers: artistData.followers?.total ?? 0,
      popularity: artistData.popularity ?? 0,
    };

    let topTracks: any[] = [];
    if (topTracksRes.ok) {
      const topData = await topTracksRes.json();
      topTracks = (topData.tracks ?? []).map((t: any) => ({
        id: t.id,
        name: t.name,
        artists: (t.artists ?? []).map((a: any) => ({ id: a.id, name: a.name })),
        album: {
          id: t.album?.id ?? "",
          name: t.album?.name ?? "",
          images: t.album?.images ?? [],
        },
        duration_ms: t.duration_ms ?? 0,
        preview_url: t.preview_url ?? null,
        uri: t.uri,
        external_urls: t.external_urls ?? {},
      }));
    }

    let albums: any[] = [];
    if (albumsRes.ok) {
      const albumsData = await albumsRes.json();
      albums = (albumsData.items ?? []).map((a: any) => ({
        id: a.id,
        name: a.name,
        images: a.images ?? [],
        release_date: a.release_date ?? "",
        total_tracks: a.total_tracks ?? 0,
        album_type: a.album_type ?? "album",
      }));
    }

    return NextResponse.json({ artist, topTracks, albums });
  } catch (err) {
    console.error("[artists] Error:", err);
    return NextResponse.json({ error: "Failed to fetch artist" }, { status: 500 });
  }
}
