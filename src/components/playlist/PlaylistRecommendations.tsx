"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { usePlayer } from "@/lib/playerContext";
import { formatDuration } from "@/lib/spotify";
import type { SpotifyTrack } from "@/lib/spotify";
import { IoAdd } from "react-icons/io5";
import { FaPlay } from "react-icons/fa";

interface Props {
  playlistId: string;
  tracks: SpotifyTrack[];
}

export default function PlaylistRecommendations({ playlistId, tracks }: Props) {
  const { playTrack } = usePlayer();
  const [recs, setRecs] = useState<SpotifyTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const fetchRecs = useCallback(async () => {
    if (fetched || loading) return;
    setLoading(true);

    // 플레이리스트의 상위 아티스트 추출
    const artistCount = new Map<string, { name: string; count: number }>();
    for (const t of tracks) {
      for (const a of t.artists) {
        const existing = artistCount.get(a.id);
        if (existing) existing.count++;
        else artistCount.set(a.id, { name: a.name, count: 1 });
      }
    }
    const topArtists = Array.from(artistCount.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map((a) => a.name);

    const existingIds = new Set(tracks.map((t) => t.id));
    const allRecs: SpotifyTrack[] = [];

    try {
      // 상위 아티스트별로 검색해서 결과 합치기
      for (const artist of topArtists.slice(0, 3)) {
        const params = new URLSearchParams({
          q: artist,
          type: "track",
          limit: "10",
        });
        const res = await fetch(`/api/search?${params}`);
        if (!res.ok) continue;
        const data = await res.json();
        for (const t of data.tracks ?? []) {
          if (!existingIds.has(t.id) && !allRecs.some((r) => r.id === t.id)) {
            allRecs.push(t);
          }
        }
      }
      setRecs(allRecs.slice(0, 10));
    } catch {}
    setFetched(true);
    setLoading(false);
  }, [tracks, fetched, loading]);

  const handleAdd = async (track: SpotifyTrack) => {
    setAddingId(track.id);
    try {
      await fetch(`/api/playlists/${playlistId}/tracks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uris: [track.uri] }),
      });
      setAddedIds((prev) => new Set([...prev, track.id]));
    } catch {}
    setAddingId(null);
  };

  if (!fetched) {
    return (
      <div className="mt-8 pt-6 border-t border-white/5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white">추천 곡</h3>
            <p className="text-xs text-lightgray mt-0.5">이 플레이리스트와 어울리는 곡</p>
          </div>
          <button
            onClick={fetchRecs}
            disabled={loading}
            className="px-4 py-1.5 rounded-full text-xs font-medium bg-lineblack text-lightgray hover:text-white hover:bg-border transition-colors cursor-pointer"
          >
            {loading ? "찾는 중..." : "추천받기"}
          </button>
        </div>
      </div>
    );
  }

  if (recs.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-white/5">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-white">추천 곡</h3>
        <p className="text-xs text-lightgray mt-0.5">이 플레이리스트와 어울리는 곡</p>
      </div>

      <div className="space-y-1">
        {recs.map((track) => {
          const albumImg =
            track.album.images[track.album.images.length - 1]?.url ??
            track.album.images[0]?.url;
          const isAdded = addedIds.has(track.id);

          return (
            <div
              key={track.id}
              className="flex items-center gap-3 px-4 py-2 rounded-md hover:bg-white/5 group transition-colors"
            >
              {/* 앨범 커버 */}
              <div
                className="w-10 h-10 rounded overflow-hidden shrink-0 bg-lineblack relative cursor-pointer"
                onClick={() => playTrack(track, recs)}
              >
                {albumImg ? (
                  <Image src={albumImg} alt={track.album.name} width={40} height={40} className="w-10 h-10 object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lightgray text-xs">♪</div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <FaPlay className="text-white text-xs" />
                </div>
              </div>

              {/* 제목 + 아티스트 */}
              <div className="min-w-0 flex-1">
                <p className="text-sm text-white truncate">{track.name}</p>
                <p className="text-xs text-lightgray truncate">
                  {track.artists.map((a) => a.name).join(", ")}
                </p>
              </div>

              {/* 시간 */}
              <span className="text-xs text-lightgray tabular-nums shrink-0">
                {formatDuration(track.duration_ms)}
              </span>

              {/* 추가 버튼 */}
              <button
                onClick={() => !isAdded && handleAdd(track)}
                disabled={addingId === track.id || isAdded}
                className={`shrink-0 p-1.5 rounded-full transition-all cursor-pointer ${
                  isAdded
                    ? "text-accent"
                    : "text-lightgray/50 opacity-0 group-hover:opacity-100 hover:text-white hover:bg-white/10"
                }`}
                title={isAdded ? "추가됨" : "플레이리스트에 추가"}
              >
                {isAdded ? (
                  <span className="text-xs font-medium">추가됨</span>
                ) : (
                  <IoAdd size={18} />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
