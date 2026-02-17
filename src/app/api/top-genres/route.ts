import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { calcGenreDistribution } from "@/lib/utils";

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
    const topRes = await spotifyFetch(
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

    // 2. 장르 집계 (me/top/artists가 이미 genres 포함 — 별도 호출 불필요)
    const topGenres = calcGenreDistribution(topArtists, 5);

    const sections: Section[] = [];

    if (topGenres.length > 0) {
      for (const { genre: name } of topGenres) {
        sections.push({
          type: "genre",
          name,
          label: formatLabel(name),
          query: `genre:"${name}"`,
        });
      }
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
    }

    const result = { sections };
    setCache(cacheKey, result, CACHE_TTL);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[top-genres] Error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
