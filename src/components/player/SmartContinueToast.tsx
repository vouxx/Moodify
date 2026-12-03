"use client";

import { useEffect, useState, useRef } from "react";
import { usePlayer } from "@/lib/playerContext";
import { extractDjContext } from "@/lib/djMode";
import { getSmartContinueMessage } from "@/lib/moodyVoice";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import type { SpotifyTrack } from "@/lib/spotify";

export default function SmartContinueToast() {
  const {
    smartContinuePrompt,
    setSmartContinuePrompt,
    queue,
    currentIndex,
    appendToQueueAndPlay,
  } = usePlayer();
  const [message] = useState(() => getSmartContinueMessage());
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = () => {
    setVisible(false);
    setTimeout(() => setSmartContinuePrompt(false), 300);
  };

  useEffect(() => {
    if (smartContinuePrompt) {
      setVisible(true);
      timerRef.current = setTimeout(() => dismiss(), 10000);
    } else {
      setVisible(false);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [smartContinuePrompt]);

  const handleContinue = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const recentTracks = queue.slice(Math.max(0, currentIndex - 4), currentIndex + 1);
      const ctx = extractDjContext(recentTracks);
      const res = await fetch("/api/dj-next", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ctx),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.tracks?.length > 0) {
          appendToQueueAndPlay(data.tracks as SpotifyTrack[]);
        }
      }
    } catch {
      // 실패 시 무시
    } finally {
      setLoading(false);
      dismiss();
    }
  };

  if (!smartContinuePrompt) return null;

  return (
    <div
      className={`fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <div className="glass-panel px-4 py-3 flex items-center gap-3 max-w-sm">
        <MoodyAvatar size="sm" />
        <p className="text-sm text-white flex-1 min-w-0">{message}</p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleContinue}
            disabled={loading}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-accent text-black hover:bg-accent-hover transition-colors disabled:opacity-50"
          >
            {loading ? "찾는 중..." : "이어듣기"}
          </button>
          <button
            onClick={dismiss}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-lineblack text-lightgray hover:text-white transition-colors"
          >
            괜찮아
          </button>
        </div>
      </div>
    </div>
  );
}
