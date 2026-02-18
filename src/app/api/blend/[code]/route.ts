import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { spotifyFetch } from "@/lib/spotify";
import { buildMoodFromGenres } from "@/lib/estimateMood";
import { computeBlendResult } from "@/lib/blendCompare";
import type { BlendUserData } from "@/types/blend";

const DB_NAME = "moodify";
const COLLECTION = "blends";
const SPOTIFY_API = "https://api.spotify.com/v1";

async function collectUserData(accessToken: string, spotifyId: string, name: string): Promise<BlendUserData> {
  const headers = { Authorization: `Bearer ${accessToken}` };

  const [artistsRes, tracksRes] = await Promise.all([
    spotifyFetch(`${SPOTIFY_API}/me/top/artists?limit=20&time_range=medium_term`, { headers }),
    spotifyFetch(`${SPOTIFY_API}/me/top/tracks?limit=20&time_range=medium_term`, { headers }),
  ]);

  const topGenres: string[] = [];
  const topArtistIds: string[] = [];
  const genreCount = new Map<string, number>();
  let artists: { genres: string[] }[] = [];

  if (artistsRes.ok) {
    const data = await artistsRes.json();
    artists = (data.items ?? []).map((a: any) => ({ genres: a.genres ?? [] }));
    for (const a of data.items ?? []) {
      topArtistIds.push(a.id);
      for (const g of a.genres ?? []) {
        genreCount.set(g, (genreCount.get(g) ?? 0) + 1);
      }
    }
  }

  const sorted = [...genreCount.entries()].sort((a, b) => b[1] - a[1]);
  for (const [g] of sorted.slice(0, 10)) topGenres.push(g);

  let avgEnergy = 0.5;
  let avgValence = 0.5;

  if (tracksRes.ok) {
    const data = await tracksRes.json();
    const items = data.items ?? [];
    if (items.length > 0) {
      const popSum = items.reduce((s: number, t: any) => s + (t.popularity ?? 50), 0);
      const avgPop = popSum / items.length;
      avgEnergy = Math.min(1, avgPop / 100 + 0.1);
      avgValence = Math.min(1, avgPop / 100);
    }
  }

  const moodDist = buildMoodFromGenres(artists);
  const moodDistribution: Record<string, number> = {};
  for (const m of moodDist) {
    moodDistribution[m.mood] = m.count;
  }

  return { spotifyId, name, topGenres, topArtistIds: topArtistIds.slice(0, 10), avgEnergy, avgValence, moodDistribution };
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code } = await params;

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const blend = await db.collection(COLLECTION).findOne({ code: code.toUpperCase() });

    if (!blend) {
      return NextResponse.json({ error: "Blend not found" }, { status: 404 });
    }

    return NextResponse.json({
      code: blend.code,
      userA: { name: blend.userA?.name, spotifyId: blend.userA?.spotifyId },
      userB: blend.userB ? { name: blend.userB.name, spotifyId: blend.userB.spotifyId } : null,
      result: blend.result ?? null,
      isOwner: blend.userA?.spotifyId === session.user.id,
    });
  } catch (err) {
    console.error("[blend/code] GET error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken || !session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code } = await params;

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION);
    const blend = await collection.findOne({ code: code.toUpperCase() });

    if (!blend) {
      return NextResponse.json({ error: "Blend not found" }, { status: 404 });
    }

    // 이미 참여 완료된 경우
    if (blend.result) {
      return NextResponse.json({ error: "Already completed" }, { status: 400 });
    }

    // 자기 자신의 블렌드에 참여하는 것 방지
    if (blend.userA?.spotifyId === session.user.id) {
      return NextResponse.json({ error: "Cannot blend with yourself" }, { status: 400 });
    }

    // 유저B 데이터 수집
    const userBData = await collectUserData(
      session.accessToken,
      session.user.id,
      session.user.name || "유저"
    );

    // 비교 결과 계산
    const result = computeBlendResult(blend.userA, userBData);

    await collection.updateOne(
      { code: code.toUpperCase() },
      { $set: { userB: userBData, result } }
    );

    return NextResponse.json({ result, userB: { name: userBData.name } });
  } catch (err) {
    console.error("[blend/code] PUT error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
