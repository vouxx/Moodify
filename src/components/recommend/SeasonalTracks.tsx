"use client";

import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";
import type { IconType } from "react-icons";
import { LuFlower2, LuSun, LuLeaf, LuSnowflake, LuMusic } from "react-icons/lu";
import Carousel from "@/components/common/Carousel";
import Image from "next/image";

const SEASON_ICONS: Record<string, IconType> = {
  spring: LuFlower2,
  summer: LuSun,
  autumn: LuLeaf,
  winter: LuSnowflake,
};

const SEASON_BG: Record<string, string> = {
  spring: "from-pink/10 to-rose/5",
  summer: "from-orange/10 to-yellow/5",
  autumn: "from-amber/10 to-orange/5",
  winter: "from-serenity/10 to-indigo/5",
};

interface Props {
  season: string;
  label: string;
  tracks: SpotifyTrack[];
}

export default function SeasonalTracks({ season, label, tracks }: Props) {
  const { playTrack, loadQueue } = usePlayer();

  if (tracks.length === 0) return null;

  const handlePlay = (track: SpotifyTrack) => {
    loadQueue(tracks);
    playTrack(track, tracks);
  };

  const SeasonIcon = SEASON_ICONS[season] ?? LuMusic;
  const bg = SEASON_BG[season] ?? "from-white/5 to-white/0";

  return (
    <div className={`rounded-2xl bg-gradient-to-r ${bg} p-5 mb-6 md:mb-8`}>
      <h2 className="text-lg font-bold mb-1 flex items-center gap-1.5">
        <SeasonIcon size={20} className="shrink-0" /> {label}
      </h2>
      <p className="text-xs text-lightgray mb-3">계절에 어울리는 음악을 골라봤어</p>
      <Carousel>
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
      </Carousel>
    </div>
  );
}
