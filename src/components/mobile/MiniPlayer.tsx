"use client";

import Image from "next/image";
import { usePlayer } from "@/lib/playerContext";
import { LuPlay, LuPause, LuSkipForward } from "react-icons/lu";
import { activateOnKey } from "@/lib/a11y";

export default function MiniPlayer() {
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    togglePlay,
    next,
    toggleMobileExpanded,
    lastPlayedRestored,
  } = usePlayer();

  if (!currentTrack) return null;

  const imageUrl =
    currentTrack.album.images[currentTrack.album.images.length - 1]?.url ??
    currentTrack.album.images[0]?.url;
  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <div className="md:hidden fixed bottom-[68px] left-1.5 right-1.5 z-40 glass-player">
      {/* 프로그레스 바 - 상단 (좌우 마진으로 radius 클리핑 방지) */}
      <div className="absolute top-0 left-4 right-4 h-[2px] rounded-full bg-white/10">
        <div
          className="h-full bg-pink rounded-full"
          style={{ width: `${progressPercent}%`, transition: "width 0.2s linear" }}
        />
      </div>

      <div
        className="flex items-center gap-3 px-3 h-14 cursor-pointer"
        onClick={toggleMobileExpanded}
        role="button"
        tabIndex={0}
        aria-label="플레이어 펼치기"
        onKeyDown={activateOnKey(toggleMobileExpanded)}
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
            {lastPlayedRestored && !isPlaying
              ? "이전에 듣던 곡"
              : currentTrack.artists.map((a) => a.name).join(", ")}
          </p>
        </div>

        {/* 재생/일시정지 */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            togglePlay();
          }}
          aria-label={isPlaying ? "일시정지" : "재생"}
          className="w-11 h-11 flex items-center justify-center flex-shrink-0"
        >
          {isPlaying ? (
            <div className="w-9 h-9 rounded-full bg-pink flex items-center justify-center">
              <LuPause size={16} className="text-white" fill="white" stroke="white" />
            </div>
          ) : (
            <div className="w-9 h-9 rounded-full bg-pink flex items-center justify-center">
              <LuPlay size={16} className="text-white ml-0.5" fill="white" stroke="white" />
            </div>
          )}
        </button>

        {/* 다음 곡 */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            next();
          }}
          aria-label="다음 곡"
          className="w-9 h-11 flex items-center justify-center flex-shrink-0"
        >
          <LuSkipForward size={22} className="text-lightgray" />
        </button>
      </div>
    </div>
  );
}
