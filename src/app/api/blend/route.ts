import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { randomInt } from "crypto";
import { createBlend, deleteExpiredBlends } from "@/lib/db/blends";

const MAX_CODE_ATTEMPTS = 5;
import { spotifyFetch } from "@/lib/spotify";
import { buildMoodFromGenres } from "@/lib/estimateMood";
import type { BlendUserData } from "@/types/blend";

const SPOTIFY_API = "https://api.spotify.com/v1";

function generateCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    // 코드가 곧 입장 권한이므로 예측 가능한 Math.random 대신 CSPRNG 사용
    code += chars[randomInt(chars.length)];
  }
  return code;
}

/** 현재 유저의 취향 데이터 수집 */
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

  // 상위 10개 장르
  const sorted = [...genreCount.entries()].sort((a, b) => b[1] - a[1]);
  for (const [g] of sorted.slice(0, 10)) topGenres.push(g);

  // 평균 에너지/발렌스 (트랙 popularity 기반 추정)
  let avgEnergy = 0.5;
  let avgValence = 0.5;

  if (tracksRes.ok) {
    const data = await tracksRes.json();
    const items = data.items ?? [];
    if (items.length > 0) {
      const popSum = items.reduce((s: number, t: any) => s + (t.popularity ?? 50), 0);
      const avgPop = popSum / items.length;
      // 인기도를 에너지/발렌스 근사값으로 사용
      avgEnergy = Math.min(1, avgPop / 100 + 0.1);
      avgValence = Math.min(1, avgPop / 100);
    }
  }

  // 무드 분포
  const moodDist = buildMoodFromGenres(artists);
  const moodDistribution: Record<string, number> = {};
  for (const m of moodDist) {
    moodDistribution[m.mood] = m.count;
  }

  return {
    spotifyId,
    name,
    topGenres,
    topArtistIds: topArtistIds.slice(0, 10),
    avgEnergy,
    avgValence,
    moodDistribution,
  };
}

export async function POST() {
  const auth = await getAuthToken();
  if (!auth?.accessToken || !auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 만료된 블렌드 정리 (실패해도 생성은 진행)
    await deleteExpiredBlends().catch(() => {});

    // 유저 데이터 수집
    const userData = await collectUserData(
      auth.accessToken,
      auth.spotifyId,
      auth.name || "유저"
    );

    // 유니크 코드 생성: code 기본 키에 맡기고, 충돌이면 새 코드로 재시도
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24시간 후 만료
    let code: string | null = null;
    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS && !code; attempt++) {
      const candidate = generateCode();
      if (await createBlend(candidate, userData, expiresAt)) code = candidate;
    }
    if (!code) {
      return NextResponse.json({ error: "Failed" }, { status: 500 });
    }

    return NextResponse.json({ code });
  } catch (err) {
    console.error("[blend] POST error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
