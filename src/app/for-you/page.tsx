"use client";

import { useEffect, useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { MdMyLocation, MdDiamond, MdReplay, MdNewReleases } from "react-icons/md";
import RecentlyPlayed from "@/components/recommend/RecentlyPlayed";
import GenreRecommendations from "@/components/recommend/GenreRecommendations";
import RecentlyPlayedRecommendations from "@/components/recommend/RecentlyPlayedRecommendations";
import HiddenGems from "@/components/recommend/HiddenGems";
import RelatedArtists from "@/components/recommend/RelatedArtists";
import ListeningPatterns from "@/components/recommend/ListeningPatterns";
import MoodHistory from "@/components/recommend/MoodHistory";
import Rediscover from "@/components/recommend/Rediscover";
import SimilarTracks from "@/components/recommend/SimilarTracks";
import NewReleases from "@/components/recommend/NewReleases";
import SeasonalTracks from "@/components/recommend/SeasonalTracks";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import MoodyMessage from "@/components/common/MoodyMessage";
import { getForYouGreeting } from "@/lib/moodyVoice";
import { useMoodyNickname } from "@/hooks/useMoodyNickname";
import Link from "next/link";
import type { ForYouCore, ForYouSections, ForYouArtists } from "@/types/forYou";
import { readCache, writeCache } from "@/lib/clientCache";
import { isClientCoolingDown, setClientCooldown } from "@/lib/cooldown";

const CACHE_KEYS = {
  core: "fy_core",
  sections: "fy_sections",
  artists: "fy_artists",
};

function SectionSkeleton() {
  return (
    <div className="mb-6">
      <div className="h-5 w-32 bg-white/5 rounded animate-pulse mb-3" />
      <div className="flex gap-3 overflow-hidden">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="w-36 h-44 rounded-xl bg-white/5 animate-pulse flex-shrink-0" />
        ))}
      </div>
    </div>
  );
}

export default function ForYouPage() {
  const { data: session, status } = useSession();
  const nickname = useMoodyNickname();
  const [core, setCore] = useState<ForYouCore | null>(null);
  const [sections, setSections] = useState<ForYouSections | null>(null);
  const [artists, setArtists] = useState<ForYouArtists | null>(null);
  const [coreLoading, setCoreLoading] = useState(true);

  // sessionStorage 캐시에서 즉시 복원
  useEffect(() => {
    setCore(readCache(CACHE_KEYS.core));
    setSections(readCache(CACHE_KEYS.sections));
    setArtists(readCache(CACHE_KEYS.artists));
  }, []);

  // 3개 API 병렬 fetch (stale-while-revalidate)
  useEffect(() => {
    if (!session?.accessToken) return;
    // 쿨다운 중이면 캐시만 사용
    if (isClientCoolingDown()) { setCoreLoading(false); return; }

    let cancelled = false;

    const handleResponse = (r: Response) => {
      if (r.status === 429) { setClientCooldown(); return null; }
      return r.ok ? r.json() : null;
    };

    // core (빠름)
    fetch("/api/for-you/core")
      .then(handleResponse)
      .then((d) => {
        if (cancelled || !d) return;
        setCore(d);
        writeCache(CACHE_KEYS.core, d);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setCoreLoading(false); });

    // sections (중간)
    fetch("/api/for-you/sections")
      .then(handleResponse)
      .then((d) => {
        if (cancelled || !d) return;
        setSections(d);
        writeCache(CACHE_KEYS.sections, d);
      })
      .catch(() => {});

    // artists (느림)
    fetch("/api/for-you/artists")
      .then(handleResponse)
      .then((d) => {
        if (cancelled || !d) return;
        setArtists(d);
        writeCache(CACHE_KEYS.artists, d);
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, [session?.accessToken]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <MoodyAvatar size="xl" className="mb-6 mx-auto" animate />
        <h1 className="text-2xl font-bold mb-2">Moody Pick</h1>
        <p className="text-lightgray mb-1">
          여기는 내가 <span className="text-pink font-semibold">너만을 위해</span> 골라주는 공간이야
        </p>
        <p className="text-lightgray/70 text-sm mb-6">
          최근 들은 음악, 좋아하는 장르, 숨겨진 명곡까지<br />
          전부 분석해서 딱 맞는 음악을 찾아줄게
        </p>
        <div className="grid grid-cols-2 gap-2 w-full max-w-xs mb-6">
          {[
            { icon: MdMyLocation, text: "취향 저격 추천" },
            { icon: MdDiamond, text: "숨겨진 명곡 발굴" },
            { icon: MdReplay, text: "다시 듣고 싶은 곡" },
            { icon: MdNewReleases, text: "신곡 알림" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-lineblack text-sm text-lightgray">
              <Icon className="text-base shrink-0" />
              <span>{text}</span>
            </div>
          ))}
        </div>
        <button
          onClick={() => signIn("spotify", { callbackUrl: "/for-you" })}
          className="px-8 py-3 rounded-full font-semibold text-sm text-white bg-accent hover:bg-accent-hover transition-all hover:scale-105"
        >
          Spotify 로그인하고 받아보기
        </button>
      </div>
    );
  }

  // 캐시도 없고 아직 로딩 중
  if (coreLoading && !core) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  const greeting = getForYouGreeting(nickname);

  return (
    <div className="pb-4">
      <MoodyMessage message={greeting.message} sub={greeting.sub} size="lg" className="mb-6 md:mb-8" />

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

      {/* === 내 기록 패널 === */}
      <div className="rounded-2xl bg-lineblack/50 p-4 mb-8">
        <RecentlyPlayed tracks={core?.recentlyPlayed ?? []} className="mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ListeningPatterns data={core?.listeningPatterns} compact />
          <MoodHistory compact />
        </div>
      </div>

      {/* === 추천 === */}
      {sections ? (
        <>
          {sections.similarTracks && (
            <SimilarTracks basedOn={sections.similarTracks.basedOn} tracks={sections.similarTracks.tracks} />
          )}
          <HiddenGems tracks={sections.hiddenGems} />
          {sections.seasonalTracks && (
            <SeasonalTracks
              season={sections.seasonalTracks.season}
              label={sections.seasonalTracks.label}
              tracks={sections.seasonalTracks.tracks}
            />
          )}
          <GenreRecommendations sections={sections.genreSections} />
          <RecentlyPlayedRecommendations tracks={sections.recommendations} />
        </>
      ) : (
        <>
          <SectionSkeleton />
          <SectionSkeleton />
        </>
      )}

      {/* === 발견 & 아티스트 === */}
      <Rediscover tracks={core?.rediscover ?? []} />
      {artists ? (
        <>
          <NewReleases releases={artists.newReleases} />
          <RelatedArtists artists={artists.relatedArtists} />
        </>
      ) : (
        <SectionSkeleton />
      )}
    </div>
  );
}
