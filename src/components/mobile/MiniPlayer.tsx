"use client";

import Image from "next/image";
import { usePlayer } from "@/lib/playerContext";
import { MdPlayArrow, MdPause, MdSkipNext } from "react-icons/md";

export default function MiniPlayer() {
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    togglePlay,
    next,
    toggleMobileExpanded,
  } = usePlayer();

  if (!currentTrack) return null;

  const imageUrl =
    currentTrack.album.images[currentTrack.album.images.length - 1]?.url ??
    currentTrack.album.images[0]?.url;
  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <div className="md:hidden fixed bottom-14 left-1.5 right-1.5 z-40 glass-player overflow-hidden">
      {/* 프로그레스 바 - 상단 얇은 라인 */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10">
        <div
          className="h-full bg-pink"
          style={{ width: `${progressPercent}%`, transition: "width 0.2s linear" }}
        />
      </div>

      <div
        className="flex items-center gap-3 px-3 h-14 cursor-pointer"
        onClick={toggleMobileExpanded}
      >
        {/* 앨범 아트 */}
        <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-lineblack">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={currentTrack.album.name}
              width={40}
              height={40}
              className="w-10 h-10 object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-lightgray text-xs">
              &#9835;
            </div>
          )}
        </div>

        {/* 트랙 정보 */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">
            {currentTrack.name}
          </p>
          <p className="text-xs text-lightgray truncate">
            {currentTrack.artists.map((a) => a.name).join(", ")}
          </p>
        </div>

        {/* 재생/일시정지 */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            togglePlay();
          }}
          className="w-11 h-11 flex items-center justify-center flex-shrink-0"
        >
          {isPlaying ? (
            <MdPause size={28} className="text-white" />
          ) : (
            <MdPlayArrow size={28} className="text-white" />
          )}
        </button>

        {/* 다음 곡 */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            next();
          }}
          className="w-9 h-11 flex items-center justify-center flex-shrink-0"
        >
          <MdSkipNext size={24} className="text-lightgray" />
        </button>
      </div>
    </div>
  );
}
