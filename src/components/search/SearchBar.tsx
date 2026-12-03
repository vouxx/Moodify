"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { IoSearch, IoClose } from "react-icons/io5";
import { useSearch, getSearchHistory, addSearchHistory, clearSearchHistory } from "@/lib/useSearch";
import type { SearchTrack } from "@/lib/useSearch";
import Image from "next/image";
import Link from "next/link";
import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";
import { getAlbumImage } from "@/lib/utils";

interface SearchBarProps {
  autoFocus?: boolean;
  onClose?: () => void;
}

export default function SearchBar({ autoFocus, onClose }: SearchBarProps) {
  const router = useRouter();
  const { playTrack } = usePlayer();
  const { query, results, loading, debouncedSearch, clear } = useSearch();
  const [focused, setFocused] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocus) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [autoFocus]);

  // 드롭다운 외부 클릭 감지
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Ctrl+K / Cmd+K 포커스
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        inputRef.current?.blur();
        setFocused(false);
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleSubmit = (q: string) => {
    if (!q.trim()) return;
    addSearchHistory(q.trim());
    setFocused(false);
    onClose?.();
    inputRef.current?.blur();
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const handleTrackPlay = (track: SearchTrack) => {
    const spotifyTrack: SpotifyTrack = {
      id: track.id,
      name: track.name,
      artists: track.artists,
      album: track.album as SpotifyTrack["album"],
      duration_ms: track.duration_ms,
      preview_url: track.preview_url,
      uri: track.uri,
      external_urls: track.external_urls,
    };
    playTrack(spotifyTrack);
    setFocused(false);
    onClose?.();
  };

  const showDropdown = focused && (query.length > 0 || history.length > 0);

  return (
    <div ref={containerRef} className="relative flex-1">
      <div className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all ${
        focused ? "bg-surface ring-1 ring-accent/30" : "bg-lineblack"
      }`}>
        <IoSearch className="text-lightgray flex-shrink-0" size={16} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => debouncedSearch(e.target.value)}
          onFocus={() => { setFocused(true); setHistory(getSearchHistory()); }}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit(query)}
          placeholder="곡, 아티스트, 앨범 검색"
          className="bg-transparent text-sm text-white placeholder:text-lightgray outline-none w-full"
        />
        {query && !onClose && (
          <button onClick={clear} aria-label="검색어 지우기" className="text-lightgray hover:text-white">
            <IoClose size={16} />
          </button>
        )}
        {onClose && (
          <button onClick={() => { clear(); onClose(); }} aria-label="검색 닫기" className="text-lightgray hover:text-white">
            <IoClose size={18} />
          </button>
        )}
        {!query && !focused && !onClose && (
          <span className="text-[10px] text-lightgray/50 hidden sm:block">Ctrl+K</span>
        )}
      </div>

      {showDropdown && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-surface backdrop-blur-2xl backdrop-saturate-[1.8] border border-border rounded-2xl shadow-2xl shadow-black/20 overflow-hidden z-50 max-h-[70vh] overflow-y-auto scrollbar-thin">
          {/* 검색 중 */}
          {loading && (
            <div className="p-4 text-center text-sm text-lightgray">검색 중...</div>
          )}

          {/* 검색어 없을 때: 최근 검색 */}
          {!query && history.length > 0 && (
            <div className="p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold">최근 검색</span>
                <button
                  onClick={() => { clearSearchHistory(); setHistory([]); }}
                  className="text-xs text-lightgray hover:text-white"
                >
                  전체 삭제
                </button>
              </div>
              {history.map((h) => (
                <button
                  key={h}
                  onClick={() => { debouncedSearch(h); handleSubmit(h); }}
                  className="w-full text-left px-2 py-1.5 text-sm text-lightgray hover:text-white hover:bg-white/5 rounded transition-colors"
                >
                  {h}
                </button>
              ))}
            </div>
          )}

          {/* 검색 결과 */}
          {query && results && !loading && (
            <div className="p-2">
              {/* 트랙 */}
              {results.tracks.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs font-semibold text-lightgray px-2 py-1">트랙</p>
                  {results.tracks.slice(0, 4).map((track) => (
                    <button
                      key={track.id}
                      onClick={() => handleTrackPlay(track)}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/5 transition-colors"
                    >
                      {track.album.images?.[0] && (
                        <Image
                          src={getAlbumImage(track.album.images, "small")}
                          alt="" width={32} height={32} className="rounded flex-shrink-0"
                        />
                      )}
                      <div className="min-w-0 text-left">
                        <p className="text-sm text-white truncate">{track.name}</p>
                        <p className="text-xs text-lightgray truncate">
                          {track.artists.map((a) => a.name).join(", ")}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* 아티스트 */}
              {results.artists.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs font-semibold text-lightgray px-2 py-1">아티스트</p>
                  {results.artists.slice(0, 3).map((artist) => (
                    <Link
                      key={artist.id}
                      href={`/artist/${artist.id}`} prefetch={false}
                      onClick={() => { setFocused(false); onClose?.(); }}
                      className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/5 transition-colors"
                    >
                      {artist.images?.[0] && (
                        <Image
                          src={getAlbumImage(artist.images, "small")}
                          alt="" width={32} height={32} className="rounded-full flex-shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm text-white truncate">{artist.name}</p>
                        <p className="text-xs text-lightgray">아티스트</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* 앨범 */}
              {results.albums.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs font-semibold text-lightgray px-2 py-1">앨범</p>
                  {results.albums.slice(0, 3).map((album) => (
                    <Link
                      key={album.id}
                      href={`/album/${album.id}`} prefetch={false}
                      onClick={() => { setFocused(false); onClose?.(); }}
                      className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/5 transition-colors"
                    >
                      {album.images?.[0] && (
                        <Image
                          src={getAlbumImage(album.images, "small")}
                          alt="" width={32} height={32} className="rounded flex-shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm text-white truncate">{album.name}</p>
                        <p className="text-xs text-lightgray truncate">
                          {album.artists?.map((a) => a.name).join(", ")}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* 더 보기 */}
              {(results.tracks.length > 0 || results.artists.length > 0 || results.albums.length > 0) && (
                <button
                  onClick={() => handleSubmit(query)}
                  className="w-full text-center py-2 text-sm text-lightgray hover:text-white transition-colors"
                >
                  &quot;{query}&quot; 전체 결과 보기
                </button>
              )}

              {/* 결과 없음 */}
              {results.tracks.length === 0 && results.artists.length === 0 && results.albums.length === 0 && results.playlists.length === 0 && (
                <div className="p-4 text-center text-sm text-lightgray">
                  검색 결과가 없습니다
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
