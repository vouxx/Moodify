import { NextRequest, NextResponse } from "next/server";
import { markPlaylistsDirty } from "@/lib/playlistDirty";
import { getAuthToken } from "@/lib/getAuthToken";
import { spotifyFetch } from "@/lib/spotify";
import { isSpotifyId, isString } from "@/lib/validate";

const MAX_NAME_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 1000;

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function PUT(
  req: NextRequest,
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
    const { name, description } = await req.json();

    if (
      (name !== undefined && !isString(name, MAX_NAME_LENGTH)) ||
      (description !== undefined && !isString(description, MAX_DESCRIPTION_LENGTH))
    ) {
      return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
    }

    const body: Record<string, string> = {};
    if (name !== undefined) body.name = name;
    if (description !== undefined) body.description = description;

    const res = await spotifyFetch(`${SPOTIFY_API}/playlists/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      console.error("[playlists/edit] Error:", res.status);
      return NextResponse.json({ error: "Failed" }, { status: res.status });
    }

    return await markPlaylistsDirty(NextResponse.json({ ok: true }));
  } catch (err) {
    console.error("[playlists/edit] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
