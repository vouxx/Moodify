"use client";

import Image from "next/image";
import type { ArtistDetail } from "@/types/artist";

export default function ArtistHeader({ artist }: { artist: ArtistDetail }) {
  const img = artist.images[0]?.url;

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6 mb-6">
      <div className="w-48 h-48 sm:w-[232px] sm:h-[232px] rounded-full overflow-hidden bg-[#282828] shrink-0 shadow-xl">
        {img ? (
          <Image src={img} alt={artist.name} width={232} height={232} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-lightgray text-5xl">♪</div>
        )}
      </div>
      <div className="text-center sm:text-left">
        <span className="text-xs font-semibold uppercase text-lightgray">아티스트</span>
        <h1 className="text-2xl sm:text-3xl lg:text-5xl font-bold mt-1 mb-2">{artist.name}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-lightgray justify-center sm:justify-start">
          {artist.genres.length > 0 && (
            <span>{artist.genres.slice(0, 3).join(", ")}</span>
          )}
          <span>팔로워 {artist.followers.toLocaleString()}명</span>
        </div>
      </div>
    </div>
  );
}
