"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useSession, signIn } from "next-auth/react";
import { MdBarChart, MdTheaters, MdEmojiEvents, MdAccessTime } from "react-icons/md";
import TasteOverview from "@/components/report/TasteOverview";
import GenreDiversity from "@/components/report/GenreDiversity";
import MoodProfile from "@/components/report/MoodProfile";
import FunFacts from "@/components/report/FunFacts";
import WeeklyRecap from "@/components/report/WeeklyRecap";
import ListeningPatterns from "@/components/recommend/ListeningPatterns";
import StatsOverview from "@/components/stats/StatsOverview";
import TopArtistsList from "@/components/stats/TopArtistsList";
import TopTracksList from "@/components/stats/TopTracksList";
import TimeRangeSelector from "@/components/stats/TimeRangeSelector";
import MoodHistory from "@/components/recommend/MoodHistory";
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

import { readCache, writeCache } from "@/lib/clientCache";
import { isClientCoolingDown, setClientCooldown } from "@/lib/cooldown";

const CACHE_KEYS = {
  report: "rp_report",
  overview: "rp_overview",
  stats: (range: string) => `rp_stats_${range}`,
};

function ReportSkeleton() {
  return (
    <div className="space-y-4 mb-6">
      <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="h-40 rounded-xl bg-white/5 animate-pulse" />
        <div className="h-40 rounded-xl bg-white/5 animate-pulse" />
      </div>
    </div>
  );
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
  const [overviewReady, setOverviewReady] = useState(false);

  // 그룹 C: stats 데이터 (기간 필터)
  const [timeRange, setTimeRange] = useState<TimeRange>("long_term");
  // 늦게 도착한 응답이 현재 선택된 기간의 데이터를 덮어쓰지 않도록 추적
  const timeRangeRef = useRef<TimeRange>("long_term");
  const statsRequestRef = useRef(0);
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);

  // sessionStorage 캐시에서 즉시 복원
  useEffect(() => {
    const cachedReport = readCache<any>(CACHE_KEYS.report);
    if (cachedReport) {
      setReport(cachedReport);
      setReportLoading(false);
      if (cachedReport.recentTracks) setRecentTracks(cachedReport.recentTracks);
    }

    const cachedOverview = readCache<{ playlists: PlaylistSummary[]; savedTotal: number }>(CACHE_KEYS.overview);
    if (cachedOverview) {
      setPlaylists(cachedOverview.playlists);
      setSavedTotal(cachedOverview.savedTotal);
      setOverviewReady(true);
    }

    const cachedStats = readCache<{ tracks: SpotifyTrack[]; artists: Artist[] }>(CACHE_KEYS.stats("long_term"));
    if (cachedStats) {
      setTracks(cachedStats.tracks);
      setArtists(cachedStats.artists);
      setStatsLoading(false);
    } else if (cachedReport?.topTracks?.length > 0) {
      setTracks(cachedReport.topTracks);
      setArtists((cachedReport.topArtists ?? []).map((a: any) => ({
        id: a.id, name: a.name,
        images: a.image ? [{ url: a.image }] : [],
        genres: a.genres ?? [], popularity: 0,
      })));
      setStatsLoading(false);
    }
  }, []);

  // 그룹 A: report fetch (SWR) — recentTracks + 초기 stats 데이터도 추출
  useEffect(() => {
    if (!session?.accessToken) return;
    let cancelled = false;

    // 쿨다운 중이면 요청 없이 캐시만 사용
    const request: Promise<any> = isClientCoolingDown()
      ? Promise.resolve(null)
      : fetch("/api/report")
          .then((res) => { if (res.status === 429) { setClientCooldown(); return null; } return res.ok ? res.json() : null; });

    request
      .then((d) => {
        if (cancelled || !d) return;
        setReport(d);
        writeCache(CACHE_KEYS.report, d);
        if (d.recentTracks) setRecentTracks(d.recentTracks);
        // report의 topTracks/topArtists를 초기 stats로 사용
        if (d.topTracks?.length > 0) {
          const mappedArtists = (d.topArtists ?? []).map((a: any) => ({
            id: a.id, name: a.name,
            images: a.image ? [{ url: a.image }] : [],
            genres: a.genres ?? [], popularity: 0,
          }));
          // 그 사이 다른 기간을 선택했다면 화면은 건드리지 않고 캐시만 채운다
          if (timeRangeRef.current === "long_term") {
            setTracks(d.topTracks);
            setArtists(mappedArtists);
          }
          writeCache(CACHE_KEYS.stats("long_term"), { tracks: d.topTracks, artists: mappedArtists });
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) { setReportLoading(false); setStatsLoading(false); } });

    return () => { cancelled = true; };
  }, [session?.accessToken]);

  // 그룹 B: playlists만 (recentTracks는 report에서 추출)
  useEffect(() => {
    if (!session?.accessToken) return;
    let cancelled = false;

    fetch("/api/playlists")
      .then((r) => r.json())
      .catch(() => ({ playlists: [] }))
      .then((plData) => {
        if (cancelled) return;
        const pl = plData.playlists ?? [];
        const st = plData.savedTotal ?? 0;
        setPlaylists(pl);
        setSavedTotal(st);
        setOverviewReady(true);
        writeCache(CACHE_KEYS.overview, { playlists: pl, savedTotal: st });
      });

    return () => { cancelled = true; };
  }, [session?.accessToken]);

  // 그룹 C: stats fetch (기간 변경 시만 lazy load)
  const fetchStats = useCallback(async (range: TimeRange) => {
    const reqId = ++statsRequestRef.current;
    const cached = readCache<{ tracks: SpotifyTrack[]; artists: Artist[] }>(CACHE_KEYS.stats(range));
    if (cached) {
      setTracks(cached.tracks);
      setArtists(cached.artists);
      setStatsLoading(false);
      return;
    }

    setStatsLoading(true);
    try {
      const [tracksRes, artistsRes] = await Promise.all([
        fetch(`/api/stats/top-tracks?time_range=${range}`),
        fetch(`/api/stats/top-artists?time_range=${range}`),
      ]);
      const newTracks = tracksRes.ok ? (await tracksRes.json()).tracks ?? [] : [];
      const newArtists = artistsRes.ok ? (await artistsRes.json()).artists ?? [] : [];
      if (tracksRes.ok && artistsRes.ok) {
        writeCache(CACHE_KEYS.stats(range), { tracks: newTracks, artists: newArtists });
      }
      // 기간을 빠르게 바꾼 경우 이전 요청의 응답은 버린다
      if (reqId !== statsRequestRef.current) return;
      setTracks(newTracks);
      setArtists(newArtists);
    } catch {}
    if (reqId === statsRequestRef.current) setStatsLoading(false);
  }, []);

  const handleTimeRangeChange = useCallback((range: TimeRange) => {
    setTimeRange(range);
    timeRangeRef.current = range;
    if (session?.accessToken) fetchStats(range);
  }, [session?.accessToken, fetchStats]);

  // --- 로딩 / 비로그인 ---
  if (status === "loading") return null;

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
            { icon: MdBarChart, text: "장르 다양성 분석" },
            { icon: MdTheaters, text: "무드 프로필" },
            { icon: MdEmojiEvents, text: "재미있는 뱃지" },
            { icon: MdAccessTime, text: "리스닝 패턴" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-lineblack text-sm text-lightgray">
              <Icon className="text-base shrink-0" />
              <span>{text}</span>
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

  return (
    <div className="space-y-8">
      {/* ── 이번 주 ── */}
      <section>
        <WeeklyRecap />
        <MoodHistory />
      </section>

      {/* ── 나의 취향 ── */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">나의 취향</h2>

        {report ? (
          <TasteOverview
            tasteDescription={report.tasteDescription}
            genreDiversityScore={report.genreDiversityScore}
            avgPopularity={report.avgPopularity}
          />
        ) : reportLoading ? (
          <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
        ) : (
          <p className="p-4 rounded-2xl bg-lineblack text-sm text-lightgray">
            취향 분석을 불러오지 못했어. 잠시 후 다시 들어와줘!
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {report ? (
            <GenreDiversity
              genres={report.topGenres}
              diversityScore={report.genreDiversityScore}
            />
          ) : reportLoading ? (
            <div className="h-40 rounded-xl bg-white/5 animate-pulse" />
          ) : null}
          {report?.moodDistribution && report.moodDistribution.length > 0 && (
            <MoodProfile
              distribution={report.moodDistribution}
              topMood={report.topMood}
            />
          )}
        </div>
      </section>

      {/* ── 리스닝 패턴 ── */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">리스닝 패턴</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {overviewReady ? (
            <StatsOverview tracks={tracks} artists={artists} playlists={playlists} savedTotal={savedTotal} recentTracks={recentTracks} />
          ) : (
            <div className="h-40 rounded-xl bg-white/5 animate-pulse" />
          )}
          {report ? (
            <ListeningPatterns data={report.listeningPatterns} compact />
          ) : reportLoading ? (
            <div className="h-40 rounded-xl bg-white/5 animate-pulse" />
          ) : null}
        </div>
      </section>

      {/* ── 뱃지 ── */}
      {report ? (
        <section>
          <FunFacts badges={report.badges} />
        </section>
      ) : reportLoading ? (
        <div className="h-32 rounded-xl bg-white/5 animate-pulse" />
      ) : null}

      {/* ── Top 아티스트 & 트랙 ── */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Top 아티스트 & 트랙</h2>
          <TimeRangeSelector selected={timeRange} onSelect={handleTimeRangeChange} />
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
      </section>
    </div>
  );
}
