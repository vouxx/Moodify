"use client";

import { useSession } from "next-auth/react";
import RecentlyPlayed from "@/components/recommend/RecentlyPlayed";
import GenreRecommendations from "@/components/recommend/GenreRecommendations";
import RecentlyPlayedRecommendations from "@/components/recommend/RecentlyPlayedRecommendations";
import { MdAutoAwesome } from "react-icons/md";
import Link from "next/link";

export default function ForYouPage() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin" />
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
        <h1 className="text-xl sm:text-2xl font-bold mb-1">나를 위한 추천</h1>
        <p className="text-xs sm:text-sm text-lightgray">
          당신의 취향을 분석해서 골라봤어요
        </p>
      </div>

      {/* AI 무드 추천 바로가기 카드 */}
      <Link
        href="/"
        className="block mb-6 md:mb-8 p-5 rounded-xl bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/20 hover:border-purple-500/40 transition-all group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
            <MdAutoAwesome size={20} className="text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold group-hover:text-white transition-colors">AI 무드 추천</p>
            <p className="text-xs text-lightgray">
              날씨, 시간, 기분을 분석해서 딱 맞는 음악을 추천받아보세요
            </p>
          </div>
        </div>
      </Link>

      <RecentlyPlayed />
      <RecentlyPlayedRecommendations />
      <GenreRecommendations />
    </div>
  );
}
