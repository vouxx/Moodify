"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { usePlayer } from "@/lib/playerContext";
import { useAlbumColor } from "@/lib/useAlbumColor";
import { parseSyncedLyrics, type LyricLine } from "@/lib/lyrics";
import Image from "next/image";
import { IoClose } from "react-icons/io5";
import LyricsAnalysis from "./LyricsAnalysis";

interface LyricsData {
  synced: LyricLine[] | null;
  plain: string | null;
}

const CACHE_KEY = "moodify_lyrics_cache";
const MAX_CACHE_SIZE = 50;

function loadCachedLyrics(trackId: string): LyricsData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cache = JSON.parse(raw);
    const entry = cache[trackId];
    if (!entry) return null;
    return {
      synced: entry.synced ? parseSyncedLyrics(entry.synced) : null,
      plain: entry.plain ?? null,
    };
  } catch {
    return null;
  }
}

function saveCachedLyrics(trackId: string, syncedRaw: string | null, plain: string | null) {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const cache = raw ? JSON.parse(raw) : {};
    // LRU: 오래된 항목 제거
    const keys = Object.keys(cache);
    if (keys.length >= MAX_CACHE_SIZE) {
      delete cache[keys[0]];
    }
    cache[trackId] = { synced: syncedRaw, plain };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {}
}

export default function LyricsPanel() {
  const { currentTrack, progress, seek, rightPanelTab, setRightPanelTab } = usePlayer();
  const [lyrics, setLyrics] = useState<LyricsData>({ synced: null, plain: null });
  const [loading, setLoading] = useState(false);
  const activeRef = useRef<HTMLParagraphElement>(null);

  const imageUrl = currentTrack?.album.images[0]?.url ?? null;
  const color = useAlbumColor(imageUrl);

  const trackId = currentTrack?.id;
  const trackName = currentTrack?.name;
  const artistName = currentTrack?.artists[0]?.name;
  const durationSec = currentTrack ? Math.round(currentTrack.duration_ms / 1000) : 0;
  const isOpen = rightPanelTab === "lyrics";

  // isCancelled: 요청별 취소 여부 (곡이 바뀌거나 패널이 닫히면 이전 응답을 버린다)
  const fetchLyrics = useCallback(async (isCancelled: () => boolean) => {
    if (!trackId || !trackName || !artistName) {
      setLyrics({ synced: null, plain: null });
      setLoading(false);
      return;
    }

    // localStorage 캐시 확인
    const cached = loadCachedLyrics(trackId);
    if (cached) {
      setLyrics(cached);
      setLoading(false);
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
      if (isCancelled()) return;
      if (!res.ok) {
        // 일시적 오류(429/5xx)를 '가사 없음'으로 캐시하지 않는다
        setLyrics({ synced: null, plain: null });
        return;
      }
      const data = await res.json();
      if (isCancelled()) return;

      const result: LyricsData = {
        synced: data.syncedLyrics ? parseSyncedLyrics(data.syncedLyrics) : null,
        plain: data.plainLyrics ?? null,
      };

      // localStorage에 캐시
      saveCachedLyrics(trackId, data.syncedLyrics ?? null, data.plainLyrics ?? null);
      setLyrics(result);
    } catch {
      if (isCancelled()) return;
      setLyrics({ synced: null, plain: null });
    } finally {
      if (!isCancelled()) setLoading(false);
    }
  }, [trackId, trackName, artistName, durationSec]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    fetchLyrics(() => cancelled);
    return () => { cancelled = true; };
  }, [isOpen, fetchLyrics]);

  // 가사를 약간 앞당겨서 보여줌 (초 단위)
  const LYRICS_AHEAD = 0.8;

  const activeIndex = useMemo(() => {
    if (!lyrics.synced) return -1;
    const adjusted = progress + LYRICS_AHEAD;
    let idx = -1;
    for (let i = 0; i < lyrics.synced.length; i++) {
      if (lyrics.synced[i].time <= adjusted) idx = i;
      else break;
    }
    return idx;
  }, [progress, lyrics.synced]);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeIndex]);

  if (!isOpen) return null;

  const bgStyle = color
    ? { background: `linear-gradient(to bottom, rgb(${color}) 0%, var(--color-background) 50%)` }
    : { background: "var(--color-background)" };

  const renderContent = () => {
    if (!currentTrack) {
      return <p className="text-lg text-lightgray">재생 중인 곡이 없습니다</p>;
    }

    if (loading) {
      return (
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          <p className="text-sm text-lightgray">가사 찾는 중...</p>
        </div>
      );
    }

    // 분석에 사용할 원본 가사 텍스트 추출
    const plainText = lyrics.synced
      ? lyrics.synced.map((l) => l.text).filter(Boolean).join("\n")
      : lyrics.plain;

    if (lyrics.synced && lyrics.synced.length > 0) {
      return (
        <div className="w-full max-w-3xl overflow-y-auto flex-1 px-8 py-8 scrollbar-none">
          {lyrics.synced.map((line, i) => (
            <p
              key={i}
              ref={i === activeIndex ? activeRef : undefined}
              onClick={() => seek(line.time)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  seek(line.time);
                }
              }}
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
          <LyricsAnalysis lyrics={plainText} trackName={trackName} artistName={artistName} />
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
          <LyricsAnalysis lyrics={plainText} trackName={trackName} artistName={artistName} />
        </div>
      );
    }

    return <p className="text-lg text-lightgray">가사를 찾을 수 없습니다</p>;
  };

  return (
    <div
      className="absolute inset-0 z-20 flex flex-col items-center rounded-xl overflow-hidden"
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
              className="w-10 h-10 rounded-lg shadow"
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
          aria-label="가사 닫기"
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
