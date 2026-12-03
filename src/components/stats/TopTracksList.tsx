"use client";

import Image from "next/image";
import Link from "next/link";
import { usePlayer } from "@/lib/playerContext";
import { formatDuration } from "@/lib/spotify";
import type { SpotifyTrack } from "@/lib/spotify";
import { getAlbumImage } from "@/lib/utils";

export default function TopTracksList({ tracks }: { tracks: SpotifyTrack[] }) {
  const { playTrack, loadQueue, currentTrack, isPlaying } = usePlayer();

  const handlePlay = (track: SpotifyTrack) => {
    loadQueue(tracks);
    playTrack(track, tracks);
  };

  if (tracks.length === 0) return null;

  return (
    <div>
      <h2 className="text-lg font-bold mb-3">네가 가장 많이 들은 곡이야</h2>
      <div className="space-y-1">
        {tracks.slice(0, 50).map((track, i) => {
          const isCurrent = currentTrack?.id === track.id;
          return (
          <button
            key={track.id}
            onClick={() => handlePlay(track)}
            className={`w-full flex items-center gap-2 sm:gap-3 p-2 rounded-lg transition-colors group text-left cursor-pointer ${isCurrent ? "bg-white/5" : "hover:bg-lineblack"}`}
          >
            {isCurrent && isPlaying ? (
              <span className="w-6 flex items-end justify-center gap-[2px] h-3 flex-shrink-0">
                <span className="eq-bar" /><span className="eq-bar" /><span className="eq-bar" />
              </span>
            ) : (
            <>
            <span className={`w-6 text-sm text-right font-medium flex-shrink-0 group-hover:hidden ${isCurrent ? "text-pink" : "text-lightgray"}`}>
              {i + 1}
            </span>
            <span className="w-6 text-sm text-white text-right hidden group-hover:block flex-shrink-0">
              &#9654;
            </span>
            </>
            )}
            {track.album.images[0] && (
              <Image
                src={getAlbumImage(track.album.images, "small")}
                alt={track.album.name}
                width={40}
                height={40}
                className="rounded flex-shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <p className={`text-sm truncate ${isCurrent ? "text-pink font-semibold" : "text-white"}`}>{track.name}</p>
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
