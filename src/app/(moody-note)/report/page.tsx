"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession, signIn } from "next-auth/react";
import TasteOverview from "@/components/report/TasteOverview";
import GenreDiversity from "@/components/report/GenreDiversity";
import MoodProfile from "@/components/report/MoodProfile";
import FunFacts from "@/components/report/FunFacts";
import ListeningPatterns from "@/components/recommend/ListeningPatterns";
import StatsOverview from "@/components/stats/StatsOverview";
import TopArtistsList from "@/components/stats/TopArtistsList";
import TopTracksList from "@/components/stats/TopTracksList";
import TimeRangeSelector from "@/components/stats/TimeRangeSelector";
import MoodyMessage from "@/components/common/MoodyMessage";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import type { TasteReport } from "@/types/report";
import type { SpotifyTrack } from "@/lib/spotify";

type TimeRange = "short_term" | "medium_term" | "long_term";

interface Artist {
  id: string;
  name: string;
  images: { url: string }[];
  genres: string[];
  popularity: number;
}

interface PlaylistSummary {
  id: string;
  tracksTotal: number;
}

interface RecentTrack {
  id: string;
  duration_ms: number;
  artists: { id: string; name: string }[];
  played_at?: string;
}

export default function ReportPage() {
  const { data: session, status } = useSession();


  // 그룹 A: report 데이터
  const [report, setReport] = useState<TasteReport | null>(null);
  const [reportLoading, setReportLoading] = useState(true);

  // 그룹 B: playlists + recent
  const [playlists, setPlaylists] = useState<PlaylistSummary[]>([]);
  const [savedTotal, setSavedTotal] = useState(0);
  const [recentTracks, setRecentTracks] = useState<RecentTrack[]>([]);

  // 그룹 C: stats 데이터 (기간 필터)
  const [timeRange, setTimeRange] = useState<TimeRange>("medium_term");
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);

  // 그룹 A: report fetch
  useEffect(() => {
    if (!session?.accessToken) return;
    let cancelled = false;
    setReportLoading(true);

    fetch("/api/report")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => { if (!cancelled && d) setReport(d); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setReportLoading(false); });

    return () => { cancelled = true; };
  }, [session?.accessToken]);

  // 그룹 B: playlists + recently-played (한 번만)
  useEffect(() => {
    if (!session?.accessToken) return;
    Promise.all([
      fetch("/api/playlists").then((r) => r.json()).catch(() => ({ playlists: [] })),
      fetch("/api/recently-played").then((r) => r.json()).catch(() => ({ tracks: [] })),
    ]).then(([plData, recentData]) => {
      setPlaylists(plData.playlists ?? []);
      setSavedTotal(plData.savedTotal ?? 0);
      setRecentTracks(recentData.tracks ?? []);
    });
  }, [session?.accessToken]);

  // 그룹 C: stats fetch (기간별)
  const fetchStats = useCallback(async (range: TimeRange) => {
    setStatsLoading(true);
    try {
      const [tracksRes, artistsRes] = await Promise.all([
        fetch(`/api/stats/top-tracks?time_range=${range}`),
        fetch(`/api/stats/top-artists?time_range=${range}`),
      ]);
      if (tracksRes.ok) {
        const data = await tracksRes.json();
        setTracks(data.tracks ?? []);
      }
      if (artistsRes.ok) {
        const data = await artistsRes.json();
        setArtists(data.artists ?? []);
      }
    } catch {}
    setStatsLoading(false);
  }, []);

  useEffect(() => {
    if (session?.accessToken) fetchStats(timeRange);
  }, [session?.accessToken, timeRange, fetchStats]);

  // --- 로딩 / 비로그인 ---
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
        <h1 className="text-2xl font-bold mb-2">Moody 노트</h1>
        <p className="text-lightgray mb-1">
          내가 너의 <span className="text-pink font-semibold">음악 취향을 분석</span>해줄게
        </p>
        <p className="text-lightgray/70 text-sm mb-6">
          어떤 장르를 좋아하는지, 언제 음악을 많이 듣는지,<br />
          너만의 음악 DNA를 알려줄게
        </p>
        <div className="grid grid-cols-2 gap-2 w-full max-w-xs mb-6">
          {[
            { emoji: "📊", text: "장르 다양성 분석" },
            { emoji: "🎭", text: "무드 프로필" },
            { emoji: "🏅", text: "재미있는 뱃지" },
            { emoji: "📅", text: "음악 일기" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-lineblack text-sm text-lightgray">
              <span>{item.emoji}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
        <button
          onClick={() => signIn("spotify", { callbackUrl: "/report" })}
          className="px-8 py-3 rounded-full font-semibold text-sm text-white bg-accent hover:bg-accent-hover transition-all hover:scale-105"
        >
          Spotify 로그인하고 확인하기
        </button>
      </div>
    );
  }

  if (reportLoading && !report) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>

      {/* 취향 요약 */}
      {report && (
        <TasteOverview
          tasteDescription={report.tasteDescription}
          genreDiversityScore={report.genreDiversityScore}
          avgPopularity={report.avgPopularity}
        />
      )}

      {/* 대시보드 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6 md:mb-8">
        <StatsOverview tracks={tracks} artists={artists} playlists={playlists} savedTotal={savedTotal} recentTracks={recentTracks} />
        {report && (
          <GenreDiversity
            genres={report.topGenres}
            diversityScore={report.genreDiversityScore}
          />
        )}
        {report && <ListeningPatterns data={report.listeningPatterns} compact />}
        {report?.moodDistribution && report.moodDistribution.length > 0 && (
          <MoodProfile
            distribution={report.moodDistribution}
            topMood={report.topMood}
          />
        )}
        {report && (
          <div className="md:col-span-2">
            <FunFacts badges={report.badges} />
          </div>
        )}
      </div>

      {/* 7. Top 아티스트 & 트랙 */}
      <div className="space-y-8 mb-6 md:mb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Top 아티스트 & 트랙</h2>
          <TimeRangeSelector selected={timeRange} onSelect={setTimeRange} />
        </div>
        {statsLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-10 h-10 rounded bg-lineblack" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-40 bg-lineblack rounded" />
                  <div className="h-2 w-24 bg-lineblack rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <TopArtistsList artists={artists} />
            <TopTracksList tracks={tracks} />
          </>
        )}
      </div>
    </>
  );
}
