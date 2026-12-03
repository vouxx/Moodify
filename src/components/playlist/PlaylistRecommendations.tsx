"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePlayer } from "@/lib/playerContext";
import { formatDuration } from "@/lib/spotify";
import type { SpotifyTrack } from "@/lib/spotify";
import { IoAdd, IoRefresh } from "react-icons/io5";
import { MdMusicNote } from "react-icons/md";
import { activateOnKey } from "@/lib/a11y";

interface Props {
  playlistId: string;
  tracks: SpotifyTrack[];
}

/** 곡 이름 정규화 (리마스터, 라이브 등 접미사 제거) */
function normalizeTrackName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s*[-–—]\s*(remaster(ed)?|deluxe|bonus|live|remix|edit|version|ver\.|acoustic|radio).*$/i, "")
    .replace(/\s*\((remaster(ed)?|deluxe|bonus|live|remix|edit|version|ver\.|acoustic|radio)[^)]*\)/gi, "")
    .trim();
}

/** 곡 고유 키 생성 (같은 곡의 다른 버전 중복 방지) */
function trackKey(track: SpotifyTrack): string {
  const name = normalizeTrackName(track.name);
  const artist = track.artists[0]?.name.toLowerCase() ?? "";
  return `${name}::${artist}`;
}

export default function PlaylistRecommendations({ playlistId, tracks }: Props) {
  const { playTrack, currentTrack, isPlaying } = usePlayer();
  const [recs, setRecs] = useState<SpotifyTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [refreshCount, setRefreshCount] = useState(0);
  const fetchingRef = useRef(false);

  const fetchRecs = useCallback(async (offset = 0) => {
    if (tracks.length === 0 || fetchingRef.current) return;
    fetchingRef.current = true;
    setLoading(true);

    const artistCount = new Map<string, { name: string; count: number }>();
    for (const t of tracks) {
      for (const a of t.artists) {
        const existing = artistCount.get(a.id);
        if (existing) existing.count++;
        else artistCount.set(a.id, { name: a.name, count: 1 });
      }
    }
    const allArtists = Array.from(artistCount.values())
      .sort((a, b) => b.count - a.count)
      .map((a) => a.name);

    // offset으로 다른 아티스트 세트 선택 (새로고침 시)
    const startIdx = (offset * 3) % Math.max(allArtists.length, 1);
    const topArtists = allArtists.slice(startIdx, startIdx + 3);
    // 부족하면 앞에서 채우기
    if (topArtists.length < 3) {
      for (const a of allArtists) {
        if (!topArtists.includes(a)) topArtists.push(a);
        if (topArtists.length >= 3) break;
      }
    }

    // 기존 곡의 ID + 이름 키 세트
    const existingIds = new Set(tracks.map((t) => t.id));
    const existingKeys = new Set(tracks.map(trackKey));
    const allRecs: SpotifyTrack[] = [];
    const seenKeys = new Set<string>();

    try {
      for (const artist of topArtists) {
        const searchOffset = offset > 0 ? `&offset=${offset * 5}` : "";
        const params = new URLSearchParams({ q: artist, type: "track", limit: "10" });
        const res = await fetch(`/api/search?${params}${searchOffset}`);
        if (!res.ok) continue;
        const data = await res.json();
        for (const t of data.tracks ?? []) {
          const key = trackKey(t);
          if (
            !existingIds.has(t.id) &&
            !existingKeys.has(key) &&
            !seenKeys.has(key) &&
            !allRecs.some((r) => r.id === t.id)
          ) {
            seenKeys.add(key);
            allRecs.push(t);
          }
          if (allRecs.length >= 5) break;
        }
        if (allRecs.length >= 5) break;
      }
      setRecs(allRecs.slice(0, 5));
    } catch {}
    setLoading(false);
    fetchingRef.current = false;
  }, [tracks]);

  useEffect(() => {
    fetchRecs(0);
  }, [fetchRecs]);

  const handleRefresh = () => {
    const next = refreshCount + 1;
    setRefreshCount(next);
    fetchRecs(next);
  };

  const handleAdd = async (track: SpotifyTrack) => {
    setAddingId(track.id);
    try {
      const res = await fetch(`/api/playlists/${playlistId}/tracks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uris: [track.uri] }),
      });
      // 실패(권한 없음 등)했는데 '추가됨'으로 표시되지 않도록
      if (res.ok) setAddedIds((prev) => new Set([...prev, track.id]));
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
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-white">추천 곡</h3>
          <p className="text-xs text-lightgray mt-0.5">이 플레이리스트와 어울리는 곡</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-lightgray hover:text-white hover:bg-white/5 transition-all"
          title="다른 추천 보기"
        >
          <IoRefresh size={14} />
          <span>새로고침</span>
        </button>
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
              role="button"
              tabIndex={0}
              onKeyDown={activateOnKey(() => playTrack(track, recs))}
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
                        <Link href={`/artist/${a.id}`} prefetch={false} onClick={(e) => e.stopPropagation()} className="hover:underline">
                          {a.name}
                        </Link>
                      </span>
                    ))}
                  </p>
                </div>
                {/* 추가 버튼 */}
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
                <Link href={`/album/${track.album.id}`} prefetch={false} onClick={(e) => e.stopPropagation()} className="hover:underline truncate">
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
