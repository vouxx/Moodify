"use client";

import { formatTotalDuration } from "@/lib/spotify";
import type { SpotifyTrack } from "@/lib/spotify";

interface Artist {
  id: string;
  name: string;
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

interface Props {
  tracks: SpotifyTrack[];
  artists: Artist[];
  playlists: PlaylistSummary[];
  savedTotal?: number;
  recentTracks: RecentTrack[];
}

export default function StatsOverview({ tracks, artists, playlists, savedTotal = 0, recentTracks }: Props) {
  if (tracks.length === 0 && artists.length === 0) return null;
  const recentListeningTime = recentTracks.reduce((sum, t) => sum + t.duration_ms, 0);
  const recentUniqueArtists = new Set(recentTracks.flatMap((t) => t.artists.map((a) => a.id)));
  const recentUniqueTracks = new Set(recentTracks.map((t) => t.id));
  const avgDuration = tracks.length > 0
    ? Math.round(tracks.reduce((sum, t) => sum + t.duration_ms, 0) / tracks.length)
    : 0;
  const repeatRate = recentTracks.length > 0
    ? Math.round((1 - recentUniqueTracks.size / recentTracks.length) * 100)
    : 0;

  const stats = [
    { label: "플레이리스트", value: `${playlists.length}개` },
    { label: "저장한 곡", value: `${savedTotal.toLocaleString()}곡` },
    { label: "감상 시간", value: formatTotalDuration(recentListeningTime) },
    { label: "아티스트", value: `${recentUniqueArtists.size}명` },
    { label: "평균 길이", value: formatTotalDuration(avgDuration) },
    { label: "반복률", value: `${repeatRate}%` },
  ];

  return (
    <div className="rounded-xl bg-lineblack p-4">
      <h3 className="text-sm font-semibold mb-3">리스닝 통계</h3>
      <div className="grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-lg font-bold">{stat.value}</p>
            <p className="text-[10px] text-lightgray mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
