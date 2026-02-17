"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";
import Image from "next/image";

export default function RecentlyPlayed() {
  const { data: session } = useSession();
  const { playTrack, loadQueue, currentTrack, isPlaying } = usePlayer();
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);

  useEffect(() => {
    if (!session?.accessToken) return;

    const controller = new AbortController();
    fetch("/api/recently-played", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.tracks) setTracks(data.tracks);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [session?.accessToken]);

  if (tracks.length === 0) return null;

  const handlePlay = (track: SpotifyTrack) => {
    loadQueue(tracks);
    playTrack(track, tracks);
  };

  return (
    <div className="mb-6 md:mb-8">
      <h2 className="text-lg font-bold mb-3">최근 재생한 곡</h2>
      <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2">
        {tracks.map((track) => {
          const img = track.album.images[0]?.url;
          const isCurrent = currentTrack?.id === track.id;
          return (
            <button
              key={track.id}
              onClick={() => handlePlay(track)}
              className="flex-shrink-0 w-[120px] group text-left"
            >
              <div className="w-[120px] h-[120px] rounded-md overflow-hidden bg-lineblack mb-2 relative">
                {img ? (
                  <Image
                    src={img}
                    alt={track.album.name}
                    width={120}
                    height={120}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lightgray">
                    ♪
                  </div>
                )}
                {isCurrent && isPlaying ? (
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <span className="flex items-end gap-[2px] h-4">
                      <span className="eq-bar" /><span className="eq-bar" /><span className="eq-bar" />
                    </span>
                  </div>
                ) : (
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <span className="text-white text-2xl opacity-0 group-hover:opacity-100 transition-opacity">
                    ▶
                  </span>
                </div>
                )}
              </div>
              <p className={`text-xs truncate ${isCurrent ? "text-pink font-semibold" : "text-white"}`}>{track.name}</p>
              <p className="text-xs text-lightgray truncate">
                {track.artists.map((a) => a.name).join(", ")}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
