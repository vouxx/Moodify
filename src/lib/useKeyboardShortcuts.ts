"use client";

import { useEffect, useCallback } from "react";
import { usePlayer } from "./playerContext";

export function useKeyboardShortcuts() {
  const { togglePlay, seek, setVolume, volume, next, prev, progress, duration, toggleMute } = usePlayer();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement).isContentEditable) return;

    switch (e.key) {
      case " ":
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
