"use client";

import Image from "next/image";
import Link from "next/link";
import { usePlayer } from "@/lib/playerContext";
import type { RelatedArtist } from "@/types/forYou";
import type { SpotifyTrack } from "@/lib/spotify";

interface Props {
  artists: RelatedArtist[];
}

export default function RelatedArtists({ artists }: Props) {
  const { playTrack, loadQueue } = usePlayer();

  if (artists.length === 0) return null;

  // 관련 아티스트의 모든 트랙을 합쳐서 하나의 큐로
  const allTracks = artists.flatMap((a) => a.topTracks ?? []);

  const handlePlay = (track: SpotifyTrack) => {
    if (allTracks.length > 0) {
      loadQueue(allTracks);
      playTrack(track, allTracks);
    }
  };

  return (
    <div className="mb-6 md:mb-8">
      <h2 className="text-lg font-bold mb-3">이 아티스트도 좋아할 걸?</h2>

      {/* 아티스트 원형 스크롤 */}
      <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0">
        {artists.map((artist) => {
          const img = artist.images[0]?.url;
          return (
            <Link
              key={artist.id}
              href={`/artist/${artist.id}`}
              className="flex-shrink-0 w-[120px] group text-center"
            >
              <div className="w-[120px] h-[120px] rounded-full overflow-hidden bg-lineblack mb-2 relative">
                {img ? (
                  <Image
                    src={img}
                    alt={artist.name}
                    width={120}
                    height={120}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lightgray text-2xl">
                    &#9835;
                  </div>
                )}
                <div className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/20 transition-colors" />
              </div>
              <p className="text-xs text-white truncate">{artist.name}</p>
              {artist.genres[0] && (
                <p className="text-xs text-lightgray truncate">{artist.genres[0]}</p>
              )}
            </Link>
          );
        })}
      </div>

      {/* 관련 아티스트 트랙 */}
      {allTracks.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-lightgray mb-3">이 아티스트들 대표곡도 들어봐</p>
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
      )}
    </div>
  );
}
