"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";
import Image from "next/image";

export default function RecentlyPlayedRecommendations() {
  const { data: session } = useSession();
  const { playTrack, loadQueue } = usePlayer();
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);

  useEffect(() => {
    if (!session?.accessToken) return;

    const controller = new AbortController();
    fetch("/api/recently-played-recommendations", { signal: controller.signal })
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
      <h2 className="text-lg font-bold mb-3">최근 들은 곡과 비슷한 추천</h2>
      <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2">
        {tracks.map((track) => {
          const img = track.album.images[0]?.url;
          return (
            <button
              key={track.id}
              onClick={() => handlePlay(track)}
              className="flex-shrink-0 w-[120px] group text-left"
            >
              <div className="w-[120px] h-[120px] rounded-md overflow-hidden bg-[#282828] mb-2 relative">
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
                    &#9835;
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <span className="text-white text-2xl opacity-0 group-hover:opacity-100 transition-opacity">
                    &#9654;
                  </span>
                </div>
              </div>
              <p className="text-xs text-white truncate">{track.name}</p>
              <p className="text-[10px] text-lightgray truncate">
                {track.artists.map((a) => a.name).join(", ")}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
