"use client";

import Image from "next/image";
import { usePlayer } from "@/lib/playerContext";

export default function PlayingAlbumCover() {
  const { currentTrack } = usePlayer();

  const imageUrl =
    currentTrack?.album.images[currentTrack.album.images.length - 1]?.url ??
    currentTrack?.album.images[0]?.url;

  return (
    <div className="w-14 h-14 rounded overflow-hidden mr-4 flex-shrink-0">
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={currentTrack?.album.name ?? ""}
          width={56}
          height={56}
          className="rounded object-cover"
        />
      ) : (
        <div className="w-full h-full bg-[#282828] rounded flex items-center justify-center">
          <span className="text-lightgray text-xs">♪</span>
        </div>
      )}
    </div>
  );
}
