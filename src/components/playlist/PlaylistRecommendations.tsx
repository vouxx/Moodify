"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePlayer } from "@/lib/playerContext";
import { formatDuration } from "@/lib/spotify";
import type { SpotifyTrack } from "@/lib/spotify";
import { IoAdd } from "react-icons/io5";
import { MdMusicNote } from "react-icons/md";

interface Props {
  playlistId: string;
  tracks: SpotifyTrack[];
}

export default function PlaylistRecommendations({ playlistId, tracks }: Props) {
  const { playTrack, currentTrack, isPlaying } = usePlayer();
  const [recs, setRecs] = useState<SpotifyTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current || tracks.length === 0) return;
    fetchedRef.current = true;

    const fetchRecs = async () => {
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
        .slice(0, 3)
        .map((a) => a.name);

      const existingIds = new Set(tracks.map((t) => t.id));
      const allRecs: SpotifyTrack[] = [];

      try {
        for (const artist of topArtists) {
          const params = new URLSearchParams({ q: artist, type: "track", limit: "5" });
          const res = await fetch(`/api/search?${params}`);
          if (!res.ok) continue;
          const data = await res.json();
          for (const t of data.tracks ?? []) {
            if (!existingIds.has(t.id) && !allRecs.some((r) => r.id === t.id)) {
              allRecs.push(t);
            }
            if (allRecs.length >= 5) break;
          }
          if (allRecs.length >= 5) break;
        }
        setRecs(allRecs.slice(0, 5));
      } catch {}
      setLoading(false);
    };

    fetchRecs();
  }, [tracks]);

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

  if (loading) {
    return (
      <div className="mt-8 pt-6 border-t border-white/5">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-white">추천 곡</h3>
          <p className="text-xs text-lightgray mt-0.5">이 플레이리스트와 어울리는 곡</p>
        </div>
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="grid grid-cols-[32px_1fr_60px] gap-3 px-4 py-2 animate-pulse">
              <div />
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-lineblack shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3 w-32 bg-lineblack rounded" />
                  <div className="h-2.5 w-20 bg-lineblack rounded" />
                </div>
              </div>
              <div className="flex items-center justify-end">
                <div className="h-3 w-8 bg-lineblack rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (recs.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-white/5">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-white">추천 곡</h3>
        <p className="text-xs text-lightgray mt-0.5">이 플레이리스트와 어울리는 곡</p>
      </div>

      <div className="mt-1">
        {recs.map((track, i) => {
          const isCurrent = currentTrack?.id === track.id;
          const albumImg =
            track.album.images[track.album.images.length - 1]?.url ??
            track.album.images[0]?.url;
          const isAdded = addedIds.has(track.id);

          return (
            <div
              key={track.id}
              onClick={() => playTrack(track, recs)}
              className="grid grid-cols-[32px_1fr_60px] md:grid-cols-[32px_1fr_1fr_60px] gap-3 px-4 py-2 rounded-md hover:bg-white/5 group transition-colors cursor-pointer"
            >
              {/* # */}
              <div className="flex items-center justify-end">
                {isCurrent && isPlaying ? (
                  <div className="flex items-end justify-center gap-[2px] h-3">
                    <span className="w-[2px] h-full bg-pink animate-pulse rounded-full" />
                    <span className="w-[2px] h-2/3 bg-pink animate-pulse rounded-full" style={{ animationDelay: "150ms" }} />
                    <span className="w-[2px] h-1/3 bg-pink animate-pulse rounded-full" style={{ animationDelay: "300ms" }} />
                  </div>
                ) : (
                  <>
                    <span className={`text-sm group-hover:hidden ${isCurrent ? "text-pink" : "text-lightgray"}`}>
                      {i + 1}
                    </span>
                    <span className="text-sm text-white hidden group-hover:block">▶</span>
                  </>
                )}
              </div>

              {/* 커버 + 제목 + 아티스트 */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded overflow-hidden shrink-0 bg-lineblack">
                  {albumImg ? (
                    <Image src={albumImg} alt={track.album.name} width={40} height={40} className="w-10 h-10 object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lightgray text-xs"><MdMusicNote /></div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm truncate ${isCurrent ? "text-pink font-semibold" : "text-white"}`}>
                    {track.name}
                  </p>
                  <p className="text-xs text-lightgray truncate">
                    {track.artists.map((a, j) => (
                      <span key={a.id}>
                        {j > 0 && ", "}
                        <Link href={`/artist/${a.id}`} onClick={(e) => e.stopPropagation()} className="hover:underline">
                          {a.name}
                        </Link>
                      </span>
                    ))}
                  </p>
                </div>
                {/* 추가 버튼 (모바일에서도 보이도록 제목 옆) */}
                <button
                  onClick={(e) => { e.stopPropagation(); if (!isAdded) handleAdd(track); }}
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

              {/* 앨범 */}
              <span className="hidden md:flex items-center text-sm text-lightgray truncate">
                <Link href={`/album/${track.album.id}`} onClick={(e) => e.stopPropagation()} className="hover:underline truncate">
                  {track.album.name}
                </Link>
              </span>

              {/* 시간 */}
              <span className="flex items-center justify-end text-sm text-lightgray tabular-nums">
                {formatDuration(track.duration_ms)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
