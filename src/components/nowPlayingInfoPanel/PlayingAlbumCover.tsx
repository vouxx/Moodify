"use client";

import Image from "next/image";
import { usePlayer } from "@/lib/playerContext";
import { MdMusicNote } from "react-icons/md";

export default function PlayingAlbumCover() {
  const { currentTrack } = usePlayer();

  const imageUrl =
    currentTrack?.album.images[currentTrack.album.images.length - 1]?.url ??
    currentTrack?.album.images[0]?.url;

  return (
    <div className="w-14 h-14 rounded-lg overflow-hidden mr-4 flex-shrink-0">
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={currentTrack?.album.name ?? ""}
          width={56}
          height={56}
          className="rounded-lg object-cover"
        />
      ) : (
        <div className="w-full h-full bg-lineblack rounded-lg flex items-center justify-center">
          <MdMusicNote className="text-lightgray text-xs" />
        </div>
      )}
    </div>
  );
}
