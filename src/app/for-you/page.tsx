"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import RecentlyPlayed from "@/components/recommend/RecentlyPlayed";
import GenreRecommendations from "@/components/recommend/GenreRecommendations";
import RecentlyPlayedRecommendations from "@/components/recommend/RecentlyPlayedRecommendations";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import Link from "next/link";
import type { ForYouData } from "@/types/forYou";

export default function ForYouPage() {
  const { data: session, status } = useSession();
  const [data, setData] = useState<ForYouData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.accessToken) return;

    let cancelled = false;
    setLoading(true);

    fetch("/api/for-you")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (cancelled) return;
        if (d) setData(d);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [session?.accessToken]);

  if (status === "loading" || (loading && !data)) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <h1 className="text-2xl font-bold mb-4">나를 위한 추천</h1>
        <p className="text-lightgray">로그인하고 맞춤 추천을 받아보세요</p>
      </div>
    );
  }

  return (
    <div className="pb-4">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-1">나를 위한 추천</h1>
        <p className="text-sm text-lightgray">
          당신의 취향을 분석해서 골라봤어요
        </p>
      </div>

      {/* Moody 추천 바로가기 카드 */}
      <Link
        href="/"
        className="block mb-6 md:mb-8 p-5 rounded-2xl bg-lineblack border border-border hover:bg-surface transition-all group"
      >
        <div className="flex items-center gap-3">
          <MoodyAvatar size="sm" animate={false} className="flex-shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold group-hover:text-white transition-colors">Moody 추천</p>
            <p className="text-xs text-lightgray">
              Moody가 날씨, 시간, 기분을 분석해서 골라준 음악
            </p>
          </div>
        </div>
      </Link>

      <RecentlyPlayed tracks={data?.recentlyPlayed ?? []} />
      <RecentlyPlayedRecommendations tracks={data?.recommendations ?? []} />
      <GenreRecommendations sections={data?.genreSections ?? []} />
    </div>
  );
}
