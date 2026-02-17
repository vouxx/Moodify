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

  const mood = req.nextUrl.searchParams.get("mood") as Mood | null;
  const feeling = req.nextUrl.searchParams.get("feeling") as Feeling | null;
  const weather = req.nextUrl.searchParams.get("weather") as WeatherCondition | null;

  try {
    const params = buildRecommendationParams({
      mood: mood ?? undefined,
      weather: weather ?? undefined,
      feeling: feeling ?? undefined,
    });

    const tracks = await getRecommendations(session.accessToken, params);

    return NextResponse.json({ tracks });
  } catch (err) {
    console.error("[auto-recommend] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
