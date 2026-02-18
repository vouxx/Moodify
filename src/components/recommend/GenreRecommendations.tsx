"use client";

import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";
import type { ForYouSectionWithTracks, ForYouSection } from "@/types/forYou";
import Image from "next/image";

interface Props {
  sections: ForYouSectionWithTracks[];
}

export default function GenreRecommendations({ sections }: Props) {
  const { playTrack, loadQueue } = usePlayer();

  if (sections.length === 0) return null;

  const handlePlay = (track: SpotifyTrack, tracks: SpotifyTrack[]) => {
    loadQueue(tracks);
    playTrack(track, tracks);
  };

  const getSectionTitle = (section: ForYouSection) => {
    if (section.type === "artist") {
      return `${section.label} 팬이잖아, 이것도 들어봐`;
    }
    return `${section.label} 좋아하잖아, 이것도 들어봐`;
  };

  return (
    <div className="space-y-6 mb-6 md:mb-8">
      {sections.map(({ section, tracks }) => (
        <div key={section.name}>
          <h2 className="text-lg font-bold mb-3">{getSectionTitle(section)}</h2>
          <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0">
            {tracks.map((track) => {
              const img = track.album.images[0]?.url;
              return (
                <button
                  key={track.id}
                  onClick={() => handlePlay(track, tracks)}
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
      ))}
    </div>
  );
}
