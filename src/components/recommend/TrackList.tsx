"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { SpotifyTrack } from "@/lib/spotify";
import { formatDuration } from "@/lib/spotify";
import { usePlayer } from "@/lib/playerContext";
import { getAlbumImage } from "@/lib/utils";
import { useToast } from "@/components/common/Toast";
import { MdBlock, MdMoreVert } from "react-icons/md";
import { activateOnKey } from "@/lib/a11y";
import AddToPlaylistButton from "@/components/playlist/AddToPlaylistButton";

interface Props {
  tracks: SpotifyTrack[];
  loading: boolean;
  onPlay?: (track: SpotifyTrack) => void;
}

function EqBars() {
  return (
    <span className="flex items-end gap-[2px] h-3">
      <span className="eq-bar" />
      <span className="eq-bar" />
      <span className="eq-bar" />
    </span>
  );
}

export default function TrackList({ tracks, loading, onPlay }: Props) {
  const { currentTrack, isPlaying } = usePlayer();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [hiddenTracks, setHiddenTracks] = useState<Set<string>>(new Set());

  const handleBlock = async (type: "track" | "artist", id: string, name: string) => {
    setMenuOpen(null);
    try {
      const res = await fetch("/api/user/blacklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, id, name }),
      });
      if (!res.ok) throw new Error(`blacklist ${res.status}`);
      if (type === "track") {
        setHiddenTracks((prev) => new Set(prev).add(id));
        showToast(`"${name}" 차단됨`);
      } else {
        // 아티스트 차단 시 해당 아티스트의 모든 트랙 숨김
        const artistTracks = tracks.filter((t) => t.artists.some((a) => a.id === id));
        setHiddenTracks((prev) => {
          const next = new Set(prev);
          artistTracks.forEach((t) => next.add(t.id));
          return next;
        });
        showToast(`${name}의 노래 차단됨`);
      }
    } catch {
      showToast("차단에 실패했습니다");
    }
  };

  if (loading) {
    return (
      <div className="space-y-2 mt-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 p-2.5 rounded-xl animate-pulse"
          >
            <div className="w-10 h-10 rounded-lg bg-lineblack flex-shrink-0" />
            <div className="flex-1 space-y-2 min-w-0">
              <div className="h-3 w-32 bg-lineblack rounded-full" />
              <div className="h-2 w-24 bg-lineblack rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const visibleTracks = tracks.filter((t) => !hiddenTracks.has(t.id));
  if (visibleTracks.length === 0) return null;

  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-lightgray mb-3">
        추천 트랙 ({visibleTracks.length})
      </h3>
      <div className="space-y-0.5">
        {visibleTracks.map((track, i) => {
          const isCurrent = currentTrack?.id === track.id;
          const isMenuOpen = menuOpen === track.id;
          return (
            <div key={track.id} className="relative">
              {/* 안쪽에 링크/더보기 버튼이 있어 <button> 대신 role="button" 사용 */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => onPlay?.(track)}
                onKeyDown={activateOnKey(() => onPlay?.(track))}
                className={`w-full flex items-center gap-2 sm:gap-3 p-2.5 rounded-xl transition-all group text-left cursor-pointer ${
                  isCurrent
                    ? "bg-accent/10 border border-accent/20"
                    : "hover:bg-white/5 border border-transparent"
                }`}
              >
                <span className="w-5 flex-shrink-0 flex justify-center">
                  {isCurrent && isPlaying ? (
                    <EqBars />
                  ) : (
                    <>
                      <span className={`text-xs text-right group-hover:hidden ${isCurrent ? 'text-pink' : 'text-lightgray'}`}>
                        {i + 1}
                      </span>
                      <span className="text-xs text-white text-right hidden group-hover:block">
                        ▶
                      </span>
                    </>
                  )}
                </span>

                {track.album.images[0] && (
                  <Image
                    src={getAlbumImage(track.album.images, "small")}
                    alt={track.album.name}
                    width={40}
                    height={40}
                    className="rounded-lg flex-shrink-0"
                  />
                )}

                <div className="flex-1 min-w-0">
                  <p className={`text-sm truncate ${isCurrent ? 'text-pink font-medium' : 'text-white'}`}>
                    {track.name}
                  </p>
                  <p className="text-xs text-lightgray truncate">
                    {track.artists.map((a, idx) => (
                      <span key={a.id}>
                        {idx > 0 && ", "}
                        <Link href={`/artist/${a.id}`} prefetch={false} onClick={(e) => e.stopPropagation()} className="hover:underline">
                          {a.name}
                        </Link>
                      </span>
                    ))}
                  </p>
                </div>

                <span className="text-xs text-lightgray flex-shrink-0 hidden sm:block group-hover:hidden">
                  {formatDuration(track.duration_ms)}
                </span>

                <AddToPlaylistButton uri={track.uri} />

                {/* 더보기 버튼 */}
                <button
                  type="button"
                  aria-label="더보기"
                  aria-expanded={isMenuOpen}
                  onClick={(e) => { e.stopPropagation(); setMenuOpen(isMenuOpen ? null : track.id); }}
                  className="hidden sm:flex items-center justify-center w-6 h-6 rounded-full text-lightgray hover:text-white hover:bg-white/10 transition-colors opacity-0 group-hover:opacity-100 focus-visible:opacity-100 flex-shrink-0"
                >
                  <MdMoreVert size={16} />
                </button>
              </div>

              {/* 드롭다운 메뉴 */}
              {isMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(null)} />
                  <div className="absolute right-2 top-full z-50 bg-surface backdrop-blur-2xl backdrop-saturate-[1.8] border border-border rounded-2xl shadow-2xl shadow-black/20 py-1 min-w-[180px]">
                    <button
                      onClick={() => handleBlock("track", track.id, track.name)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-lightgray hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <MdBlock size={16} />
                      이 노래 차단
                    </button>
                    {track.artists.map((artist) => (
                      <button
                        key={artist.id}
                        onClick={() => handleBlock("artist", artist.id, artist.name)}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-lightgray hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <MdBlock size={16} />
                        {artist.name} 차단
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
