"use client";

import Link from "next/link";
import { usePlayer } from "@/lib/playerContext";

export default function PlayingTrackInfo() {
  const { currentTrack } = usePlayer();

  return (
    <div className="transition-all duration-300 ease-in-out flex flex-col justify-center mr-4 text-left min-w-0">
      <p className="block max-w-[310px] text-[14px] leading-[22px] text-left text-white truncate">
        {currentTrack ? (
          <Link href={`/album/${currentTrack.album.id}`} className="hover:underline">
            {currentTrack.name}
          </Link>
        ) : (
          "재생 중인 곡 없음"
        )}
      </p>
      <p className="block max-w-[310px] text-[11px] leading-[18px] text-left text-lightgray truncate">
        {currentTrack?.artists.map((a, i) => (
          <span key={a.id}>
            {i > 0 && ", "}
            <Link href={`/artist/${a.id}`} className="hover:underline">
              {a.name}
            </Link>
          </span>
        ))}
      </p>
    </div>
  );
}
