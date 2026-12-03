"use client";

import { useEffect, useCallback } from "react";
import { usePlayer } from "./playerContext";

export function useKeyboardShortcuts() {
  const { togglePlay, seek, setVolume, volume, next, prev, progress, duration, toggleMute } = usePlayer();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const tag = target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return;

    switch (e.key) {
      case " ":
        // 포커스된 버튼/링크의 Space 활성화를 가로채지 않는다
        if (target.closest?.("button, a, summary, [role='button'], [role='slider']")) return;
        e.preventDefault();
        togglePlay();
        break;
      case "ArrowLeft":
        e.preventDefault();
        if (e.shiftKey) prev();
        else seek(Math.max(0, progress - 5));
        break;
      case "ArrowRight":
        e.preventDefault();
        if (e.shiftKey) next();
        else seek(Math.min(duration, progress + 5));
        break;
      case "ArrowUp":
        e.preventDefault();
        setVolume(Math.min(100, volume + 10));
        break;
      case "ArrowDown":
        e.preventDefault();
        setVolume(Math.max(0, volume - 10));
        break;
      case "m":
      case "M":
        toggleMute();
        break;
    }
  }, [togglePlay, seek, setVolume, volume, next, prev, progress, duration, toggleMute]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
