"use client";

import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";
import type { NewRelease } from "@/types/forYou";
import Image from "next/image";

interface Props {
  releases: NewRelease[];
}

export default function NewReleases({ releases }: Props) {
  const { playTrack, loadQueue } = usePlayer();

  if (releases.length === 0) return null;

  const allTracks = releases.flatMap((r) =>
    r.tracks.map((t) => ({ ...t, _releaseDate: r.releaseDate, _artistName: r.artistName }))
  );

  const handlePlay = (track: SpotifyTrack) => {
    const queue = allTracks as SpotifyTrack[];
    loadQueue(queue);
    playTrack(track, queue);
  };

  return (
    <div className="mb-6 md:mb-8">
      <h2 className="text-lg font-bold mb-1">네가 좋아하는 아티스트가 새 곡 냈어!</h2>
      <p className="text-xs text-lightgray mb-3">최근 한 달 안에 나온 곡이야</p>
      <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0">
        {allTracks.map((track) => {
          const img = track.album.images[0]?.url;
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
                    &#9835;
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <span className="text-white text-2xl opacity-0 group-hover:opacity-100 transition-opacity">
                    &#9654;
                  </span>
                </div>
                {/* NEW 뱃지 */}
                <span className="absolute top-1.5 left-1.5 bg-accent text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                  NEW
                </span>
              </div>
              <p className="text-xs text-white truncate">{track.name}</p>
              <p className="text-xs text-lightgray truncate">{track._artistName}</p>
              <p className="text-[10px] text-lightgray/60">{track._releaseDate}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
