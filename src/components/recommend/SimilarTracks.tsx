"use client";

import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";
import Image from "next/image";

interface Props {
  basedOn: SpotifyTrack;
  tracks: SpotifyTrack[];
}

export default function SimilarTracks({ basedOn, tracks }: Props) {
  const { playTrack, loadQueue } = usePlayer();

  if (tracks.length === 0) return null;

  const handlePlay = (track: SpotifyTrack) => {
    loadQueue(tracks);
    playTrack(track, tracks);
  };

  const basedImg = basedOn.album.images[0]?.url;

  return (
    <div className="mb-6 md:mb-8">
      <h2 className="text-lg font-bold mb-3">이 곡이 좋았다면</h2>

      {/* 기준곡 하이라이트 */}
      <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-lineblack">
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-white/5 flex-shrink-0">
          {basedImg ? (
            <Image src={basedImg} alt={basedOn.name} width={48} height={48} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-lightgray text-sm">&#9835;</div>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{basedOn.name}</p>
          <p className="text-xs text-lightgray truncate">{basedOn.artists[0]?.name} — 이 곡과 비슷한 곡</p>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0">
        {tracks.map((track) => {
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
              </div>
              <p className="text-xs text-white truncate">{track.name}</p>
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
