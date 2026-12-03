"use client";

import Image from "next/image";
import { usePlayer } from "@/lib/playerContext";
import { useAlbumColor } from "@/lib/useAlbumColor";
import AudioVisualizer from "@/components/visualizer/AudioVisualizer";
import {
  LuSkipBack, LuSkipForward, LuPlay, LuPause,
  LuMinimize, LuRepeat, LuRepeat1, LuShuffle,
} from "react-icons/lu";

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function FullscreenPlayer() {
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    shuffle,
    repeat,
    isFullscreen,
    audioFeatures,
    togglePlay,
    next,
    prev,
    seek,
    toggleShuffle,
    toggleRepeat,
    toggleFullscreen,
  } = usePlayer();

  const imageUrl = currentTrack?.album.images[0]?.url ?? null;
  const color = useAlbumColor(imageUrl);

  if (!isFullscreen) return null;

  return (
    <div className="ctx-dark fixed inset-0 z-[9999] bg-black hidden md:flex items-center justify-center select-none">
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

      {/* 파티클 비주얼라이저 */}
      <div className="absolute inset-0 pointer-events-none">
        <AudioVisualizer
          isPlaying={isPlaying}
          tempo={audioFeatures?.tempo}
          energy={audioFeatures?.energy}
          color={color}
        />
      </div>

      {/* 종료 버튼 */}
      <button
        onClick={toggleFullscreen}
        aria-label="전체화면 종료"
        className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors z-10"
      >
        <LuMinimize size={24} />
      </button>

      {/* 메인 컨텐츠 */}
      <div className="relative z-10 flex flex-col items-center gap-8 w-full max-w-lg px-8">
        {/* 앨범 아트 */}
        <div className="w-72 h-72 md:w-96 md:h-96 rounded-lg overflow-hidden shadow-2xl">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={currentTrack?.album.name ?? ""}
              width={384}
              height={384}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-lineblack flex items-center justify-center">
              <span className="text-lightgray text-4xl">&#9835;</span>
            </div>
          )}
        </div>

        {/* 트랙 정보 */}
        <div className="text-center w-full">
          <h2 className="text-xl md:text-2xl font-bold text-white truncate">
            {currentTrack?.name ?? "재생 중인 곡이 없습니다"}
          </h2>
          <p className="text-sm md:text-base text-lightgray mt-1 truncate">
            {currentTrack?.artists.map((a) => a.name).join(", ")}
          </p>
        </div>

        {/* 프로그레스 바 */}
        <div className="w-full">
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
            className={`transition-colors ${shuffle ? "text-accent" : "text-white/70 hover:text-white"}`}
          >
            <LuShuffle size={20} />
          </button>

          <button onClick={prev} aria-label="이전 곡" className="text-white/70 hover:text-white transition-colors">
            <LuSkipBack size={32} />
          </button>

          <button
            onClick={togglePlay}
            aria-label={isPlaying ? "일시정지" : "재생"}
            className="w-14 h-14 rounded-full bg-pink flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? (
              <LuPause size={24} className="text-white" fill="white" stroke="white" />
            ) : (
              <LuPlay size={24} className="text-white ml-0.5" fill="white" stroke="white" />
            )}
          </button>

          <button onClick={next} aria-label="다음 곡" className="text-white/70 hover:text-white transition-colors">
            <LuSkipForward size={32} />
          </button>

          <button
            onClick={toggleRepeat}
            aria-label={repeat === "one" ? "한 곡 반복" : repeat === "all" ? "전체 반복" : "반복 끔"}
            className={`transition-colors ${repeat !== "off" ? "text-accent" : "text-white/70 hover:text-white"}`}
          >
            {repeat === "one" ? <LuRepeat1 size={20} /> : <LuRepeat size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
}
