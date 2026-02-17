import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

const SPOTIFY_API = "https://api.spotify.com/v1/me/tracks";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing track id" }, { status: 400 });
  }

  const res = await fetch(`${SPOTIFY_API}/contains?ids=${id}`, {
    headers: { Authorization: `Bearer ${session.accessToken}` },
  });

  if (!res.ok) {
    return NextResponse.json({ error: "Spotify API error" }, { status: res.status });
  }

  const [saved] = await res.json();
  return NextResponse.json({ saved });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Missing track id" }, { status: 400 });
  }

  const res = await fetch(`${SPOTIFY_API}?ids=${id}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${session.accessToken}` },
  });

  if (!res.ok) {
    return NextResponse.json({ error: "Spotify API error" }, { status: res.status });
  }

  return NextResponse.json({ saved: true });
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Missing track id" }, { status: 400 });
  }

  const res = await fetch(`${SPOTIFY_API}?ids=${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${session.accessToken}` },
  });

  if (!res.ok) {
    return NextResponse.json({ error: "Spotify API error" }, { status: res.status });
  }

  return NextResponse.json({ saved: false });
}
