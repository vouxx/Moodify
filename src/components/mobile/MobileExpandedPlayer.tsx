"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { usePlayer } from "@/lib/playerContext";
import { useAlbumColor } from "@/lib/useAlbumColor";
import {
  MdSkipPrevious,
  MdSkipNext,
  MdPlayArrow,
  MdPause,
  MdVolumeUp,
  MdVolumeOff,
} from "react-icons/md";
import { TbRepeat, TbRepeatOnce, TbArrowsShuffle, TbWaveSine } from "react-icons/tb";
import { IoChevronDown } from "react-icons/io5";

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function MobileExpandedPlayer() {
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    volume,
    shuffle,
    repeat,
    djMode,
    togglePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    toggleDjMode,
    isMobileExpanded,
    toggleMobileExpanded,
  } = usePlayer();

  const imageUrl = currentTrack?.album.images[0]?.url ?? null;
  useAlbumColor(imageUrl);

  // 스와이프 다운으로 닫기
  const touchStartY = useRef(0);
  const [dragY, setDragY] = useState(0);
  const isDragging = useRef(false);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    isDragging.current = false;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const dy = e.touches[0].clientY - touchStartY.current;
    if (dy > 10) {
      isDragging.current = true;
      setDragY(dy);
    }
  }, []);

  const onTouchEnd = useCallback(() => {
    if (dragY > 120) {
      toggleMobileExpanded();
    }
    setDragY(0);
    isDragging.current = false;
  }, [dragY, toggleMobileExpanded]);

  if (!isMobileExpanded) return null;

  return (
    <div
      className="md:hidden ctx-dark fixed inset-0 z-[9999] bg-black flex flex-col select-none animate-mobile-player-up"
      style={
        dragY > 0
          ? { transform: `translateY(${dragY}px)`, opacity: Math.max(0.5, 1 - dragY / 400) }
          : undefined
      }
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* 블러 배경 */}
      {imageUrl && (
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src={imageUrl}
            alt=""
            fill
            className="object-cover scale-110 blur-[80px] opacity-40"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>
      )}

      {/* 접기 버튼 */}
      <div className="relative z-10 flex justify-center pt-3 pb-1">
        <button
          onClick={toggleMobileExpanded}
          className="p-2 text-white/60 active:text-white"
        >
          <IoChevronDown size={28} />
        </button>
      </div>

      {/* 메인 콘텐츠 */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 gap-6 pb-12">
        {/* 앨범 아트 */}
        <div className="w-72 h-72 rounded-xl overflow-hidden shadow-2xl flex-shrink-0">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={currentTrack?.album.name ?? ""}
              width={288}
              height={288}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-lineblack flex items-center justify-center">
              <span className="text-lightgray text-4xl">&#9835;</span>
            </div>
          )}
        </div>

        {/* 트랙 정보 */}
        <div className="text-center w-full max-w-xs">
          <h2 className="text-xl font-bold text-white truncate">
            {currentTrack?.name ?? "재생 중인 곡이 없습니다"}
          </h2>
          <p className="text-sm text-lightgray mt-1 truncate">
            {currentTrack?.artists.map((a) => a.name).join(", ")}
          </p>
        </div>

        {/* 프로그레스 바 */}
        <div
          className="w-full max-w-xs"
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
        >
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={progress}
            onChange={(e) => seek(Number(e.target.value))}
            className="input_range w-full"
          />
          <div className="flex justify-between text-xs text-lightgray mt-1">
            <span>{formatTime(progress)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* 컨트롤 */}
        <div className="flex items-center gap-6">
          <button
            onClick={toggleShuffle}
            className={`p-2 transition-colors ${
              shuffle ? "text-pink" : "text-white/60 active:text-white"
            }`}
          >
            <TbArrowsShuffle size={22} />
          </button>

          <button
            onClick={prev}
            className="p-2 text-white/70 active:text-white transition-colors"
          >
            <MdSkipPrevious size={36} />
          </button>

          <button
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-white flex items-center justify-center active:scale-95 transition-transform"
          >
            {isPlaying ? (
              <MdPause size={36} className="text-black" />
            ) : (
              <MdPlayArrow size={36} className="text-black" />
            )}
          </button>

          <button
            onClick={next}
            className="p-2 text-white/70 active:text-white transition-colors"
          >
            <MdSkipNext size={36} />
          </button>

          <button
            onClick={toggleRepeat}
            className={`p-2 transition-colors ${
              repeat !== "off" ? "text-pink" : "text-white/60 active:text-white"
            }`}
          >
            {repeat === "one" ? (
              <TbRepeatOnce size={22} />
            ) : (
              <TbRepeat size={22} />
            )}
          </button>
        </div>

        {/* 볼륨 */}
        <div
          className="flex items-center gap-3 w-full max-w-xs"
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
        >
          <button onClick={toggleMute} className="text-white/60 active:text-white p-1">
            {volume === 0 ? <MdVolumeOff size={20} /> : <MdVolumeUp size={20} />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="input_range flex-1"
          />
        </div>

        {/* MOODY DJ 토글 */}
        <button
          onClick={toggleDjMode}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-colors ${
            djMode
              ? "bg-pink/20 text-pink border border-pink/30"
              : "bg-white/5 text-white/50 border border-white/10"
          }`}
        >
          <TbWaveSine size={14} />
          MOODY DJ {djMode ? "ON" : "OFF"}
        </button>
      </div>
    </div>
  );
}
