"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { usePlayer } from "@/lib/playerContext";
import { useAlbumColor } from "@/lib/useAlbumColor";
import { parseSyncedLyrics, type LyricLine } from "@/lib/lyrics";
import Image from "next/image";
import { IoClose } from "react-icons/io5";

interface LyricsData {
  synced: LyricLine[] | null;
  plain: string | null;
}

export default function LyricsPanel() {
  const { currentTrack, progress, seek, rightPanelTab, setRightPanelTab } = usePlayer();
  const [lyrics, setLyrics] = useState<LyricsData>({ synced: null, plain: null });
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const activeRef = useRef<HTMLParagraphElement>(null);
  const cacheRef = useRef<Map<string, LyricsData>>(new Map());

  const imageUrl = currentTrack?.album.images[0]?.url ?? null;
  const color = useAlbumColor(imageUrl);

  const trackId = currentTrack?.id;
  const trackName = currentTrack?.name;
  const artistName = currentTrack?.artists[0]?.name;
  const durationSec = currentTrack ? Math.round(currentTrack.duration_ms / 1000) : 0;
  const isOpen = rightPanelTab === "lyrics";

  const fetchLyrics = useCallback(async () => {
    if (!trackId || !trackName || !artistName) {
      setLyrics({ synced: null, plain: null });
      return;
    }

    const cached = cacheRef.current.get(trackId);
    if (cached) {
      setLyrics(cached);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        artist: artistName,
        title: trackName,
        ...(durationSec ? { duration: String(durationSec) } : {}),
      });

      const res = await fetch(`/api/lyrics?${params}`);
      const data = await res.json();

      const result: LyricsData = {
        synced: data.syncedLyrics ? parseSyncedLyrics(data.syncedLyrics) : null,
        plain: data.plainLyrics ?? null,
      };

      cacheRef.current.set(trackId, result);
      setLyrics(result);
    } catch {
      setLyrics({ synced: null, plain: null });
    }
    setLoading(false);
  }, [trackId, trackName, artistName, durationSec]);

  useEffect(() => {
    if (isOpen) fetchLyrics();
  }, [isOpen, fetchLyrics]);

  // 가사를 약간 앞당겨서 보여줌 (초 단위)
  const LYRICS_AHEAD = 0.8;

  useEffect(() => {
    if (!lyrics.synced) return;
    const adjusted = progress + LYRICS_AHEAD;
    let idx = -1;
    for (let i = 0; i < lyrics.synced.length; i++) {
      if (lyrics.synced[i].time <= adjusted) idx = i;
      else break;
    }
    setActiveIndex(idx);
  }, [progress, lyrics.synced]);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeIndex]);

  if (!isOpen) return null;

  const bgStyle = color
    ? { background: `linear-gradient(to bottom, rgb(${color}) 0%, rgb(18,18,18) 50%)` }
    : { background: "rgb(18,18,18)" };

  const renderContent = () => {
    if (!currentTrack) {
      return <p className="text-lg text-lightgray">재생 중인 곡이 없습니다</p>;
    }

    if (loading) {
      return <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin" />;
    }

    if (lyrics.synced && lyrics.synced.length > 0) {
      return (
        <div className="w-full max-w-3xl overflow-y-auto flex-1 px-8 py-8 scrollbar-none">
          {lyrics.synced.map((line, i) => (
            <p
              key={i}
              ref={i === activeIndex ? activeRef : undefined}
              onClick={() => seek(line.time)}
              className={`py-2 leading-8 transition-all duration-300 cursor-pointer hover:text-white/80 ${
                i === activeIndex
                  ? "text-white font-bold text-2xl"
                  : i < activeIndex
                    ? "text-white/25 text-lg"
                    : "text-white/40 text-lg"
              }`}
            >
              {line.text || "\u00A0"}
            </p>
          ))}
        </div>
      );
    }

    if (lyrics.plain) {
      return (
        <div className="w-full max-w-3xl overflow-y-auto flex-1 px-8 py-8 scrollbar-none">
          {lyrics.plain.split("\n").map((line, i) => (
            <p key={i} className="py-1.5 text-lg leading-8 text-white/60">
              {line || "\u00A0"}
            </p>
          ))}
        </div>
      );
    }

    return <p className="text-lg text-lightgray">가사를 찾을 수 없습니다</p>;
  };

  return (
    <div
      className="absolute inset-0 z-20 flex flex-col items-center rounded-lg overflow-hidden"
      style={bgStyle}
    >
      {/* 상단 바 */}
      <div className="w-full flex items-center justify-between px-6 py-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {imageUrl && (
            <Image
              src={imageUrl}
              alt={currentTrack?.name ?? ""}
              width={40}
              height={40}
              className="w-10 h-10 rounded shadow"
            />
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{currentTrack?.name}</p>
            <p className="text-xs text-white/60 truncate">
              {currentTrack?.artists.map((a) => a.name).join(", ")}
            </p>
          </div>
        </div>
        <button
          onClick={() => setRightPanelTab("queue")}
          className="text-white/60 hover:text-white transition-colors shrink-0 ml-3"
        >
          <IoClose size={24} />
        </button>
      </div>

      {/* 가사 콘텐츠 */}
      <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center overflow-hidden">
        {renderContent()}
      </div>
    </div>
  );
}
