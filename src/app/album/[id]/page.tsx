"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePlayer } from "@/lib/playerContext";
import { formatDuration } from "@/lib/spotify";
import type { SpotifyTrack } from "@/lib/spotify";
import type { AlbumDetail } from "@/types/album";
import { readCache, writeCache } from "@/lib/clientCache";
import AlbumHeader from "@/components/album/AlbumHeader";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import { IoMdShuffle } from "react-icons/io";
import { AlbumSkeleton } from "@/components/common/Skeleton";
import LoginRequired from "@/components/common/LoginRequired";
import { activateOnKey } from "@/lib/a11y";
import AddToPlaylistButton from "@/components/playlist/AddToPlaylistButton";

export default function AlbumPage() {
  const { id } = useParams<{ id: string }>();
  const { status } = useSession();
  const { playTrack, loadQueue, currentTrack, isPlaying } = usePlayer();
  const [album, setAlbum] = useState<AlbumDetail | null>(null);
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated" || !id) return;

    // 캐시 즉시 표시 (SWR)
    const cacheKey = `album:${id}`;
    const cached = readCache<{ album: AlbumDetail; tracks: SpotifyTrack[] }>(cacheKey);
    if (cached) {
      setAlbum(cached.album);
      setTracks(cached.tracks ?? []);
      setLoading(false);
    }

    // 백그라운드 갱신 (캐시 유무와 무관하게 항상 fetch)
    let cancelled = false;
    if (!cached) setLoading(true);

    const fetchAlbum = async (retries = 2): Promise<void> => {
      try {
        const res = await fetch(`/api/albums/${id}`);
        if (cancelled) return;
        if (res.status === 429 && retries > 0) {
          await new Promise((r) => setTimeout(r, 3000));
          if (!cancelled) return fetchAlbum(retries - 1);
          return;
        }
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        setAlbum(data.album);
        setTracks(data.tracks ?? []);
        writeCache(cacheKey, data);
      } catch {}
    };

    fetchAlbum().finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [status, id]);

  if (status === "unauthenticated") return <LoginRequired message="앨범을 보려면 Spotify 로그인이 필요해" />;
  if (loading) return <AlbumSkeleton />;

  if (!album) {
    return <p className="text-lightgray text-center mt-20">앨범을 불러올 수 없습니다</p>;
  }

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      loadQueue(tracks);
      playTrack(tracks[0], tracks);
    }
  };

  const handleShuffle = () => {
    if (tracks.length > 0) {
      const shuffled = [...tracks].sort(() => Math.random() - 0.5);
      loadQueue(shuffled);
      playTrack(shuffled[0], shuffled);
    }
  };

  return (
    <div className="pb-4">
      <AlbumHeader album={album} />

      <div className="flex items-center gap-4 mb-6">
        <button onClick={handlePlayAll} aria-label="앨범 재생" className="w-14 h-14 rounded-full bg-accent flex items-center justify-center hover:scale-105 active:scale-95 transition-transform">
          <FaPlay size={20} className="text-black ml-1" />
        </button>
        <button onClick={handleShuffle} aria-label="셔플 재생" className="text-lightgray hover:text-white transition-colors">
          <IoMdShuffle size={28} />
        </button>
      </div>

      <div className="space-y-0.5">
        {tracks.map((track, idx) => {
          const isCurrent = currentTrack?.id === track.id;
          return (
            <div
              key={track.id}
              onClick={() => playTrack(track, tracks)}
              role="button"
              tabIndex={0}
              onKeyDown={activateOnKey(() => playTrack(track, tracks))}
              className={`grid grid-cols-[24px_1fr_28px] sm:grid-cols-[32px_1fr_60px_28px] items-center gap-2 sm:gap-3 px-3 py-2 rounded-md cursor-pointer hover:bg-white/5 transition-colors ${isCurrent ? "bg-white/10" : ""}`}
            >
              <span className={`text-sm text-center ${isCurrent ? "text-pink" : "text-lightgray"}`}>
                {isCurrent && isPlaying ? (
                  <span className="inline-flex items-end gap-[2px] h-3 justify-center">
                    <span className="w-[2px] h-full bg-pink animate-pulse rounded-full" />
                    <span className="w-[2px] h-2/3 bg-pink animate-pulse rounded-full" style={{ animationDelay: "150ms" }} />
                    <span className="w-[2px] h-1/3 bg-pink animate-pulse rounded-full" style={{ animationDelay: "300ms" }} />
                  </span>
                ) : (
                  idx + 1
                )}
              </span>
              <div className="min-w-0">
                <p className={`text-sm truncate ${isCurrent ? "text-pink font-semibold" : "text-white"}`}>{track.name}</p>
                <p className="text-xs text-lightgray truncate">
                  {track.artists.map((a, i) => (
                    <span key={a.id}>
                      {i > 0 && ", "}
                      <Link href={`/artist/${a.id}`} prefetch={false} onClick={(e) => e.stopPropagation()} className="hover:underline">
                        {a.name}
                      </Link>
                    </span>
                  ))}
                </p>
              </div>
              <span className="hidden sm:block text-xs text-lightgray text-right tabular-nums">{formatDuration(track.duration_ms)}</span>
              <AddToPlaylistButton uri={track.uri} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
