"use client";

import { useState } from "react";
import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";
import type { ForYouSectionWithTracks } from "@/types/forYou";
import Image from "next/image";

interface Props {
  sections: ForYouSectionWithTracks[];
}

export default function GenreRecommendations({ sections }: Props) {
  const { playTrack, loadQueue } = usePlayer();
  const [selected, setSelected] = useState(0);

  if (sections.length === 0) return null;

  const current = sections[selected];

  const handlePlay = (track: SpotifyTrack) => {
    loadQueue(current.tracks);
    playTrack(track, current.tracks);
  };

  return (
    <div className="mb-6 md:mb-8">
      <h2 className="text-lg font-bold mb-1">장르별 추천</h2>
      <p className="text-xs text-lightgray mb-3">네가 좋아하는 장르에서 골라봤어</p>

      {/* 장르 칩 */}
      <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1 mb-4 -mx-4 px-4 md:mx-0 md:px-0">
        {sections.map((s, i) => (
          <button
            key={s.section.name}
            onClick={() => setSelected(i)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              i === selected
                ? "bg-pink text-white"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            {s.section.label}
          </button>
        ))}
      </div>

      {/* 선택된 장르 트랙 */}
      <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0">
        {current.tracks.map((track) => {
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
