"use client";

import { useEffect, useRef, useCallback } from "react";

interface UseCrossfadeOptions {
  progress: number;
  duration: number;
  isPlaying: boolean;
  crossfadeDuration: number;
  volume: number;
  onNext: () => void;
  setVolume: (vol: number) => void;
}

export function useCrossfade({
  progress,
  duration,
  isPlaying,
  crossfadeDuration,
  volume,
  onNext,
  setVolume,
}: UseCrossfadeOptions) {
  const isFadingRef = useRef(false);
  const targetVolumeRef = useRef(volume);
  const fadeAnimRef = useRef<number | null>(null);

  // 타겟 볼륨 추적 (유저가 설정한 실제 볼륨)
  useEffect(() => {
    if (!isFadingRef.current) {
      targetVolumeRef.current = volume;
    }
  }, [volume]);

  // 페이드 아웃 감지
  useEffect(() => {
    if (
      crossfadeDuration <= 0 ||
      !isPlaying ||
      duration === 0 ||
      isFadingRef.current
    ) return;

    const remaining = duration - progress;
    if (remaining <= crossfadeDuration && remaining > 0.5) {
      // 페이드 아웃 시작
      isFadingRef.current = true;
      const startVolume = targetVolumeRef.current;
      const fadeStartTime = performance.now();
      const fadeDurationMs = remaining * 1000;

      const animate = () => {
        const elapsed = performance.now() - fadeStartTime;
        const ratio = Math.min(elapsed / fadeDurationMs, 1);
        const newVol = Math.round(startVolume * (1 - ratio));
        setVolume(Math.max(0, newVol));

        if (ratio < 1) {
          fadeAnimRef.current = requestAnimationFrame(animate);
        }
      };

      fadeAnimRef.current = requestAnimationFrame(animate);
    }
  }, [progress, duration, isPlaying, crossfadeDuration, setVolume]);

  // 트랙 변경 시 페이드 인
  const fadeIn = useCallback(() => {
    if (crossfadeDuration <= 0) return;

    isFadingRef.current = true;
    if (fadeAnimRef.current) cancelAnimationFrame(fadeAnimRef.current);

    const endVolume = targetVolumeRef.current;
    setVolume(0);
    const fadeStartTime = performance.now();
    const fadeDurationMs = Math.min(crossfadeDuration * 1000, 3000);

    const animate = () => {
      const elapsed = performance.now() - fadeStartTime;
      const ratio = Math.min(elapsed / fadeDurationMs, 1);
      const newVol = Math.round(endVolume * ratio);
      setVolume(newVol);

      if (ratio < 1) {
        fadeAnimRef.current = requestAnimationFrame(animate);
      } else {
        isFadingRef.current = false;
      }
    };

    fadeAnimRef.current = requestAnimationFrame(animate);
  }, [crossfadeDuration, setVolume]);

  // 클린업
  useEffect(() => {
    return () => {
      if (fadeAnimRef.current) cancelAnimationFrame(fadeAnimRef.current);
    };
  }, []);

  return { fadeIn, isFading: isFadingRef.current };
}
