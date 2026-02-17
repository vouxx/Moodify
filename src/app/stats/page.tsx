"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import TimeRangeSelector from "@/components/stats/TimeRangeSelector";
import TopTracksList from "@/components/stats/TopTracksList";
import TopArtistsList from "@/components/stats/TopArtistsList";
import GenreChart from "@/components/stats/GenreChart";
import type { SpotifyTrack } from "@/lib/spotify";

type TimeRange = "short_term" | "medium_term" | "long_term";

interface Artist {
  id: string;
  name: string;
  images: { url: string }[];
  genres: string[];
  popularity: number;
}

interface GenreData {
  genre: string;
  count: number;
}

export default function StatsPage() {
  const { data: session, status } = useSession();
  const [timeRange, setTimeRange] = useState<TimeRange>("medium_term");
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [genres, setGenres] = useState<GenreData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async (range: TimeRange) => {
    // sessionStorage 캐시 확인
    const cacheKey = `stats:${range}`;
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        const data = JSON.parse(cached);
        setTracks(data.tracks ?? []);
        setArtists(data.artists ?? []);
        setGenres(data.genres ?? []);
        setLoading(false);
        return;
      }
    } catch {}

    setLoading(true);
    try {
      const [tracksRes, artistsRes] = await Promise.all([
        fetch(`/api/stats/top-tracks?time_range=${range}`),
        fetch(`/api/stats/top-artists?time_range=${range}`),
      ]);

      const result: { tracks?: SpotifyTrack[]; artists?: Artist[]; genres?: GenreData[] } = {};

      if (tracksRes.ok) {
        const data = await tracksRes.json();
        result.tracks = data.tracks ?? [];
        setTracks(result.tracks!);
      }

      if (artistsRes.ok) {
        const data = await artistsRes.json();
        result.artists = data.artists ?? [];
        result.genres = data.genreDistribution ?? [];
        setArtists(result.artists!);
        setGenres(result.genres!);
      }

      if ((result.tracks?.length ?? 0) > 0 || (result.artists?.length ?? 0) > 0) {
        try { sessionStorage.setItem(cacheKey, JSON.stringify(result)); } catch {}
      }
    } catch {
      // 에러 무시
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session?.accessToken) {
      fetchStats(timeRange);
    }
  }, [session?.accessToken, timeRange, fetchStats]);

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
        <h1 className="text-2xl font-bold mb-4">내 통계</h1>
        <p className="text-lightgray">로그인하고 나의 음악 취향을 분석해보세요</p>
      </div>
    );
  }

  return (
    <div className="pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">내 음악 통계</h1>
          <p className="text-sm text-lightgray">
            나의 음악 취향을 한눈에 확인해보세요
          </p>
        </div>
        <TimeRangeSelector selected={timeRange} onSelect={setTimeRange} />
      </div>

      {loading ? (
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="h-5 w-32 bg-lineblack rounded animate-pulse" />
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="flex gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded bg-lineblack" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-40 bg-lineblack rounded" />
                    <div className="h-2 w-24 bg-lineblack rounded" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <GenreChart data={genres} />
          <TopArtistsList artists={artists} />
          <TopTracksList tracks={tracks} />
        </div>
      )}
    </div>
  );
}
