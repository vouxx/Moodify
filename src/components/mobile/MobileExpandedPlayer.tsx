"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { usePlayer } from "@/lib/playerContext";
import { useAlbumColor } from "@/lib/useAlbumColor";
import {
  LuSkipBack,
  LuSkipForward,
  LuPlay,
  LuPause,
  LuVolume2,
  LuVolumeX,
  LuRepeat,
  LuRepeat1,
  LuShuffle,
  LuAudioLines,
  LuChevronDown,
} from "react-icons/lu";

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
          aria-label="플레이어 접기"
          className="p-2 text-white/60 active:text-white"
        >
          <LuChevronDown size={26} />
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
            aria-label="재생 위치"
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
            aria-label="셔플"
            aria-pressed={shuffle}
            className={`p-2 transition-colors ${
              shuffle ? "text-pink" : "text-white/60 active:text-white"
            }`}
          >
            <LuShuffle size={20} />
          </button>

          <button
            onClick={prev}
            aria-label="이전 곡"
            className="p-2 text-white/70 active:text-white transition-colors"
          >
            <LuSkipBack size={32} />
          </button>

          <button
            onClick={togglePlay}
            aria-label={isPlaying ? "일시정지" : "재생"}
            className="w-16 h-16 rounded-full bg-pink flex items-center justify-center active:scale-95 transition-transform"
          >
            {isPlaying ? (
              <LuPause size={28} className="text-white" fill="white" stroke="white" />
            ) : (
              <LuPlay size={28} className="text-white ml-0.5" fill="white" stroke="white" />
            )}
          </button>

          <button
            onClick={next}
            aria-label="다음 곡"
            className="p-2 text-white/70 active:text-white transition-colors"
          >
            <LuSkipForward size={32} />
          </button>

          <button
            onClick={toggleRepeat}
            aria-label={repeat === "one" ? "한 곡 반복" : repeat === "all" ? "전체 반복" : "반복 끔"}
            className={`p-2 transition-colors ${
              repeat !== "off" ? "text-pink" : "text-white/60 active:text-white"
            }`}
          >
            {repeat === "one" ? (
              <LuRepeat1 size={20} />
            ) : (
              <LuRepeat size={20} />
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
          <button onClick={toggleMute} aria-label={volume === 0 ? "음소거 해제" : "음소거"} className="text-white/60 active:text-white p-1">
            {volume === 0 ? <LuVolumeX size={18} /> : <LuVolume2 size={18} />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="볼륨"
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
          <LuAudioLines size={14} />
          MOODY DJ {djMode ? "ON" : "OFF"}
        </button>
      </div>
    </div>
  );
}
