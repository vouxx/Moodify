"use client";

import Image from "next/image";
import type { ArtistDetail } from "@/types/artist";
import { MdMusicNote } from "react-icons/md";

export default function ArtistHeader({ artist }: { artist: ArtistDetail }) {
  const img = artist.images[0]?.url;

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6 mb-6">
      <div className="w-48 h-48 sm:w-[232px] sm:h-[232px] rounded-full overflow-hidden bg-lineblack shrink-0 shadow-xl">
        {img ? (
          <Image src={img} alt={artist.name} width={232} height={232} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-lightgray text-5xl"><MdMusicNote /></div>
        )}
      </div>
      <div className="text-center sm:text-left">
        <span className="text-xs font-semibold uppercase text-lightgray">아티스트</span>
        <h1 className="text-2xl sm:text-3xl lg:text-5xl font-bold mt-1 mb-2">{artist.name}</h1>
        {artist.genres.length > 0 && (
          <p className="text-sm text-lightgray">
            {artist.genres.slice(0, 3).join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}
