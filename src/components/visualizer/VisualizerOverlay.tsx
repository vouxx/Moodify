"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePlayer } from "@/lib/playerContext";
import { useAlbumColor } from "@/lib/useAlbumColor";
import AudioVisualizer from "./AudioVisualizer";
import Image from "next/image";
import { IoClose } from "react-icons/io5";
import { MdSkipPrevious, MdSkipNext, MdPlayArrow, MdPause } from "react-icons/md";

export default function VisualizerOverlay() {
  const {
    isVisualizerOpen, toggleVisualizer,
    currentTrack, isPlaying,
    togglePlay, next, prev,
  } = usePlayer();
  const imageUrl = currentTrack?.album.images[0]?.url ?? null;
  const color = useAlbumColor(imageUrl);

  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [captureError, setCaptureError] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCapture = useCallback(async () => {
    try {
      const stream: MediaStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
        // @ts-ignore - preferCurrentTab is Chrome-specific
        preferCurrentTab: true,
      } as any);

      // 비디오 트랙은 필요 없으므로 즉시 중지
      stream.getVideoTracks().forEach((t) => t.stop());

      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length === 0) {
        setCaptureError(true);
        return;
      }

      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(new MediaStream(audioTracks));
      const analyserNode = audioCtx.createAnalyser();
      analyserNode.fftSize = 256;
      analyserNode.smoothingTimeConstant = 0.7;
      source.connect(analyserNode);

      audioCtxRef.current = audioCtx;
      streamRef.current = stream;
      setAnalyser(analyserNode);
      setCaptureError(false);

      // 스트림 종료 감지
      audioTracks[0].addEventListener("ended", () => {
        cleanup();
      });
    } catch {
      setCaptureError(true);
    }
  }, []);

  const cleanup = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioCtxRef.current?.close();
    audioCtxRef.current = null;
    setAnalyser(null);
  }, []);

  // 비주얼라이저 열릴 때 자동 캡처 시도
  useEffect(() => {
    if (!isVisualizerOpen) {
      cleanup();
      setCaptureError(false);
    }
  }, [isVisualizerOpen, cleanup]);

  if (!isVisualizerOpen) return null;

  return (
    <div className="ctx-dark fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
      {/* 닫기 버튼 */}
      <button
        onClick={toggleVisualizer}
        className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors z-10"
      >
        <IoClose size={32} />
      </button>

      {/* 비주얼라이저 (하단) */}
      {analyser && (
        <div className="absolute bottom-0 left-0 right-0 h-[40%]">
          <AudioVisualizer
            isPlaying={isPlaying}
            color={color}
            lineCount={48}
          />
        </div>
      )}

      {/* 중앙 컨텐츠 */}
      <div className="relative z-10 flex flex-col items-center gap-6">
        {/* 앨범 커버 */}
        <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-xl overflow-hidden shadow-2xl">
          {imageUrl ? (
            <Image src={imageUrl} alt={currentTrack?.name ?? ""} width={320} height={320} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-lineblack flex items-center justify-center text-6xl text-lightgray">&#9835;</div>
          )}
        </div>

        {/* 트랙 정보 */}
        <div className="text-center">
          <p className="text-xl sm:text-2xl font-bold text-white mb-1">{currentTrack?.name ?? ""}</p>
          <p className="text-sm text-lightgray">
            {currentTrack?.artists.map((a) => a.name).join(", ")}
          </p>
        </div>

        {/* 재생 컨트롤 */}
        <div className="flex items-center gap-6">
          <button onClick={prev} className="text-white/70 hover:text-white transition-colors">
            <MdSkipPrevious size={36} />
          </button>
          <button
            onClick={togglePlay}
            className="w-14 h-14 rounded-full bg-white flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? (
              <MdPause size={32} className="text-black" />
            ) : (
              <MdPlayArrow size={32} className="text-black" />
            )}
          </button>
          <button onClick={next} className="text-white/70 hover:text-white transition-colors">
            <MdSkipNext size={36} />
          </button>
        </div>

        {/* 오디오 캡처 버튼 */}
        {!analyser && (
          <button
            onClick={startCapture}
            className="mt-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-sm text-white transition-colors"
          >
            {captureError ? "다시 시도" : "오디오 연결"}
          </button>
        )}
        {captureError && (
          <p className="text-xs text-white/40">탭 오디오 공유를 허용해주세요</p>
        )}
      </div>
    </div>
  );
}
