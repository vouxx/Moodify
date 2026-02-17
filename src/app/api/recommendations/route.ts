import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getRecommendations } from "@/lib/spotify";
import { buildRecommendationParams } from "@/lib/recommend";
import type { Mood, Feeling } from "@/lib/recommend";
import type { WeatherCondition } from "@/lib/weather";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const mood = searchParams.get("mood") as Mood | null;
  const weather = searchParams.get("weather") as WeatherCondition | null;
  const feeling = searchParams.get("feeling") as Feeling | null;

  const params = buildRecommendationParams({
    mood: mood ?? undefined,
    weather: weather ?? undefined,
    feeling: feeling ?? undefined,
  });

  try {
    const tracks = await getRecommendations(session.accessToken, params);
    const withPreview = tracks.filter((t: any) => t.preview_url);
    console.log(`[recommendations] Total: ${tracks.length}, With preview_url: ${withPreview.length}`);
    return NextResponse.json({ tracks, params });
  } catch (err) {
    console.error("[recommendations] Error:", err);
    console.error("[recommendations] Params:", JSON.stringify(params));
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}
