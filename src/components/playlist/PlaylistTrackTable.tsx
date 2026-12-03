"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatDuration } from "@/lib/spotify";
import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";
import { MdMusicNote } from "react-icons/md";
import { activateOnKey } from "@/lib/a11y";

interface PlaylistTrackItem extends SpotifyTrack {
  added_at?: string;
}

interface Props {
  tracks: PlaylistTrackItem[];
  onPlay: (track: SpotifyTrack, index: number) => void;
}

const PAGE_SIZE = 50;

function formatAddedDate(dateStr?: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 1) return "오늘";
  if (diffDays < 7) return `${diffDays}일 전`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}주 전`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}개월 전`;

  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function PlaylistTrackTable({ tracks, onPlay }: Props) {
  const { currentTrack, isPlaying } = usePlayer();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // 표시 개수 리셋은 부모가 플레이리스트 id를 key로 넘겨 처리한다
  // (tracks 참조가 바뀔 때마다 리셋하면 나머지 트랙 로드 완료 시 스크롤 위치가 튄다)

  // IntersectionObserver로 무한 스크롤
  const loadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, tracks.length));
  }, [tracks.length]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) loadMore(); },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  const visibleTracks = tracks.slice(0, visibleCount);
  const hasMore = visibleCount < tracks.length;

  return (
    <div>
      {/* 헤더 */}
      <div className="grid grid-cols-[32px_1fr_60px] md:grid-cols-[32px_1fr_1fr_60px] lg:grid-cols-[32px_1fr_1fr_120px_60px] gap-3 px-4 py-2 border-b border-white/10 text-xs text-lightgray uppercase tracking-wider">
        <span className="text-right">#</span>
        <span>제목</span>
        <span className="hidden md:block">앨범</span>
        <span className="hidden lg:block">추가한 날짜</span>
        <span className="text-right">시간</span>
      </div>

      {/* 트랙 목록 */}
      <div className="mt-1">
        {visibleTracks.map((track, i) => {
          const isCurrent = currentTrack?.id === track.id;
          const albumImg =
            track.album.images[track.album.images.length - 1]?.url ??
            track.album.images[0]?.url;

          return (
            // 안쪽에 아티스트/앨범 링크가 있어 <button> 대신 role="button" 사용
            <div
              key={`${track.id}-${i}`}
              role="button"
              tabIndex={0}
              onClick={() => onPlay(track, i)}
              onKeyDown={activateOnKey(() => onPlay(track, i))}
              className="grid grid-cols-[32px_1fr_60px] md:grid-cols-[32px_1fr_1fr_60px] lg:grid-cols-[32px_1fr_1fr_120px_60px] gap-3 px-4 py-2 rounded-md hover:bg-white/5 group w-full text-left transition-colors cursor-pointer"
            >
              {/* # / 재생 아이콘 */}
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
                    <span className="text-sm text-white hidden group-hover:block">
                      ▶
                    </span>
                  </>
                )}
              </div>

              {/* 커버 + 제목 + 아티스트 */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded overflow-hidden shrink-0 bg-lineblack">
                  {albumImg ? (
                    <Image
                      src={albumImg}
                      alt={track.album.name}
                      width={40}
                      height={40}
                      className="w-10 h-10 object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lightgray text-xs">
                      <MdMusicNote />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm truncate ${isCurrent ? "text-pink font-semibold" : "text-white"}`}>
                    {track.name}
                  </p>
                  <p className="text-xs text-lightgray truncate">
                    {track.artists.map((a, i) => (
                      <span key={a.id}>
                        {i > 0 && ", "}
                        <Link href={`/artist/${a.id}`} prefetch={false} onClick={(e) => e.stopPropagation()} className="hover:underline">
                          {a.name}
                        </Link>
                      </span>
                    ))}
                  </p>
                </div>
              </div>

              {/* 앨범 */}
              <span className="hidden md:flex items-center text-sm text-lightgray truncate">
                <Link href={`/album/${track.album.id}`} prefetch={false} onClick={(e) => e.stopPropagation()} className="hover:underline truncate">
                  {track.album.name}
                </Link>
              </span>

              {/* 추가한 날짜 */}
              <span className="hidden lg:flex items-center text-sm text-lightgray">
                {formatAddedDate(track.added_at)}
              </span>

              {/* 시간 */}
              <span className="flex items-center justify-end text-sm text-lightgray tabular-nums">
                {formatDuration(track.duration_ms)}
              </span>
            </div>
          );
        })}
      </div>

      {/* 무한 스크롤 감지 영역 */}
      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-6">
          <div className="w-6 h-6 border-2 border-lightgray border-t-white rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
