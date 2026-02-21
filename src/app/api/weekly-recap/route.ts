import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { spotifyFetch, extractTrack } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import clientPromise from "@/lib/mongodb";
import { getWeeklyRecapComment } from "@/lib/moodyVoice";
import { MOOD_LABELS } from "@/lib/autoMood";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 30 * 60 * 1000; // 30분

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken || !session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `weekly-recap:${session.user.email}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    // 1) Spotify 최근 재생 (최대 50곡)
    const res = await spotifyFetch(`${SPOTIFY_API}/me/player/recently-played?limit=50`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    let recentTracks: any[] = [];
    if (res.ok) {
      const data = await res.json();
      recentTracks = (data.items ?? [])
        .map((item: any) => {
          const track = extractTrack(item);
          return track ? { ...track, played_at: item.played_at } : null;
        })
        .filter(Boolean);
    }

    // 이번 주 범위 (월요일 00:00 ~ 지금)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const monday = new Date(now);
    monday.setDate(now.getDate() - mondayOffset);
    monday.setHours(0, 0, 0, 0);

    const weekTracks = recentTracks.filter(
      (t: any) => new Date(t.played_at) >= monday
    );

    const trackCount = weekTracks.length;
    const totalMinutes = Math.round(
      weekTracks.reduce((sum: number, t: any) => sum + (t.duration_ms ?? 0), 0) / 60000
    );

    // 탑 아티스트
    const artistCounts = new Map<string, { name: string; image: string; count: number }>();
    for (const t of weekTracks) {
      for (const a of t.artists ?? []) {
        const existing = artistCounts.get(a.id);
        if (existing) {
          existing.count++;
        } else {
          const image = t.album?.images?.[t.album.images.length - 1]?.url ?? "";
          artistCounts.set(a.id, { name: a.name, image, count: 1 });
        }
      }
    }
    const topArtistEntry = [...artistCounts.values()].sort((a, b) => b.count - a.count)[0] ?? null;

    // 새 아티스트 카운트 (이번 주에만 등장한 아티스트 vs 이전 기록)
    const weekArtistIds = new Set(artistCounts.keys());
    const olderTracks = recentTracks.filter(
      (t: any) => new Date(t.played_at) < monday
    );
    const olderArtistIds = new Set<string>();
    for (const t of olderTracks) {
      for (const a of t.artists ?? []) olderArtistIds.add(a.id);
    }
    const newArtistCount = [...weekArtistIds].filter((id) => !olderArtistIds.has(id)).length;

    // 2) MongoDB mood_history에서 이번 주 무드 데이터
    let topMood: { mood: string; label: string; count: number } | null = null;
    try {
      const client = await clientPromise;
      const db = client.db("moodify");
      const moodEntries = await db
        .collection("mood_history")
        .find({
          spotifyId: session.user.id,
          timestamp: { $gte: monday },
        })
        .toArray();

      if (moodEntries.length > 0) {
        const moodCounts = new Map<string, number>();
        for (const entry of moodEntries) {
          const m = entry.mood as string;
          moodCounts.set(m, (moodCounts.get(m) ?? 0) + 1);
        }
        const sorted = [...moodCounts.entries()].sort((a, b) => b[1] - a[1]);
        if (sorted[0]) {
          const [moodKey, count] = sorted[0];
          topMood = {
            mood: moodKey,
            label: (MOOD_LABELS as Record<string, string>)[moodKey] ?? moodKey,
            count,
          };
        }
      }
    } catch {
      // MongoDB 연결 실패해도 Spotify 데이터만으로 진행
    }

    const comment = getWeeklyRecapComment({
      trackCount,
      topMoodLabel: topMood?.label,
      newArtistCount,
    });

    const result = {
      trackCount,
      totalMinutes,
      topArtist: topArtistEntry,
      topMood,
      newArtistCount,
      comment,
    };

    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[weekly-recap] error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
