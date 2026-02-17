"use client";

import Image from "next/image";
import Link from "next/link";
import type { SpotifyTrack } from "@/lib/spotify";
import { formatDuration } from "@/lib/spotify";

interface Props {
  tracks: SpotifyTrack[];
  loading: boolean;
  onPlay?: (track: SpotifyTrack) => void;
}

export default function TrackList({ tracks, loading, onPlay }: Props) {
  if (loading) {
    return (
      <div className="space-y-3 mt-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 p-2 rounded-lg animate-pulse"
          >
            <div className="w-10 h-10 rounded bg-[#282828] flex-shrink-0" />
            <div className="flex-1 space-y-2 min-w-0">
              <div className="h-3 w-32 bg-[#282828] rounded" />
              <div className="h-2 w-24 bg-[#282828] rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tracks.length === 0) return null;

  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-lightgray mb-3">
        추천 트랙 ({tracks.length})
      </h3>
      <div className="space-y-1">
        {tracks.map((track, i) => {
          return (
            <button
              key={track.id}
              onClick={() => onPlay?.(track)}
              className="w-full flex items-center gap-2 sm:gap-3 p-2 rounded-lg transition-colors group text-left hover:bg-[#282828] cursor-pointer"
            >
              <span className="w-5 text-xs text-lightgray text-right group-hover:hidden flex-shrink-0">
                {i + 1}
              </span>
              <span className="w-5 text-xs text-white text-right hidden group-hover:block flex-shrink-0">
                ▶
              </span>

              {track.album.images[0] && (
                <Image
                  src={track.album.images[track.album.images.length - 1]?.url ?? track.album.images[0].url}
                  alt={track.album.name}
                  width={40}
                  height={40}
                  className="rounded flex-shrink-0"
                />
              )}

              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{track.name}</p>
                <p className="text-xs text-lightgray truncate">
                  {track.artists.map((a, i) => (
                    <span key={a.id}>
                      {i > 0 && ", "}
                      <Link href={`/artist/${a.id}`} onClick={(e) => e.stopPropagation()} className="hover:underline">
                        {a.name}
                      </Link>
                    </span>
                  ))}
                </p>
              </div>

              <span className="text-xs text-lightgray flex-shrink-0 hidden sm:block">
                {formatDuration(track.duration_ms)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
