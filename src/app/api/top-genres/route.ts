import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";

const CACHE_TTL = 10 * 60 * 1000; // 10분

function formatLabel(genre: string): string {
  return genre
    .split(/[\s-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export interface Section {
  type: "genre" | "artist";
  name: string;
  label: string;
  query: string;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `top-genres:${session.user?.email}`;
  const cached = getCache<any>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  const headers = { Authorization: `Bearer ${session.accessToken}` };

  try {
    // 1. Top Artists 가져오기
    const topRes = await fetch(
      "https://api.spotify.com/v1/me/top/artists?limit=20&time_range=medium_term",
      { headers }
    );

    if (!topRes.ok) {
      console.error("[top-genres] Top artists failed:", topRes.status);
      return NextResponse.json({ sections: [] });
    }

    const topData = await topRes.json();
    const topArtists = topData.items ?? [];

    if (topArtists.length === 0) {
      return NextResponse.json({ sections: [] });
    }

    const artistIds: string[] = topArtists.map((a: any) => a.id);

    // 2. 아티스트 상세 (batch) - genres 포함
    const batchIds = artistIds.slice(0, 50).join(",");
    const detailRes = await fetch(
      `https://api.spotify.com/v1/artists?ids=${batchIds}`,
      { headers }
    );

    let artists: any[] = [];
    if (detailRes.ok) {
      const detailData = await detailRes.json();
      artists = detailData.artists ?? [];
    }

    // 3. 장르 집계
    const genreMap = new Map<string, { count: number }>();

    for (const artist of artists) {
      for (const genre of artist?.genres ?? []) {
        const entry = genreMap.get(genre) || { count: 0 };
        entry.count++;
        genreMap.set(genre, entry);
      }
    }

    const sections: Section[] = [];

    if (genreMap.size > 0) {
      // 장르가 있으면 장르 기반 섹션
      const sorted = [...genreMap.entries()]
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 5);

      for (const [name] of sorted) {
        sections.push({
          type: "genre",
          name,
          label: formatLabel(name),
          query: `genre:"${name}"`,
        });
      }
      console.log("[top-genres] Genre sections:", sections.map(s => s.name));
    } else {
      // 장르가 없으면 아티스트 기반 섹션 (상위 5명)
      const topFive = topArtists.slice(0, 5);
      for (const artist of topFive) {
        sections.push({
          type: "artist",
          name: artist.id,
          label: artist.name,
          query: `artist:"${artist.name}"`,
        });
      }
      console.log("[top-genres] Artist fallback sections:", sections.map(s => s.label));
    }

    const result = { sections };
    setCache(cacheKey, result, CACHE_TTL);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[top-genres] Error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
