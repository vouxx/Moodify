import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const artist = searchParams.get("artist");
  const title = searchParams.get("title");
  const duration = searchParams.get("duration");

  if (!artist || !title) {
    return NextResponse.json({ syncedLyrics: null, plainLyrics: null });
  }

  try {
    const params = new URLSearchParams({
      artist_name: artist,
      track_name: title,
      ...(duration ? { duration } : {}),
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(`https://lrclib.net/api/get?${params}`, {
      headers: { "User-Agent": "Moodify/1.0" },
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json({ syncedLyrics: null, plainLyrics: null });
    }

    const data = await res.json();
    return NextResponse.json({
      syncedLyrics: data.syncedLyrics ?? null,
      plainLyrics: data.plainLyrics ?? null,
    });
  } catch {
    return NextResponse.json({ syncedLyrics: null, plainLyrics: null });
  }
}
