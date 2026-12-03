"use client";

import Link from "next/link";
import { usePlayer } from "@/lib/playerContext";
import MarqueeText from "@/components/common/MarqueeText";

export default function PlayingTrackInfo() {
  const { currentTrack } = usePlayer();

  return (
    <div className="transition-all duration-300 ease-in-out flex flex-col justify-center mr-4 text-left min-w-0 max-w-[310px]">
      <MarqueeText key={`title-${currentTrack?.id}`} className="text-sm leading-[22px] text-white" always>
        {currentTrack ? (
          <Link href={`/album/${currentTrack.album.id}`} prefetch={false} className="hover:underline">
            {currentTrack.name}
          </Link>
        ) : (
          "재생 중인 곡 없음"
        )}
      </MarqueeText>
      <MarqueeText key={`artist-${currentTrack?.id}`} className="text-[11px] leading-[18px] text-lightgray" always>
        {currentTrack?.artists.map((a, i) => (
          <span key={a.id}>
            {i > 0 && ", "}
            <Link href={`/artist/${a.id}`} prefetch={false} className="hover:underline">
              {a.name}
            </Link>
          </span>
        ))}
      </MarqueeText>
    </div>
  );
}
