"use client";

import Image from "next/image";
import Link from "next/link";
import type { RelatedArtist } from "@/types/forYou";

interface Props {
  artists: RelatedArtist[];
}

export default function RelatedArtists({ artists }: Props) {

  if (artists.length === 0) return null;

  return (
    <div className="mb-6 md:mb-8">
      <h2 className="text-lg font-bold mb-1">이 아티스트도 좋아할 걸?</h2>
      <p className="text-xs text-lightgray mb-3">네 취향과 비슷한 아티스트야</p>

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

    </div>
  );
}
