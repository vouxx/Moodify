"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePlayer } from "@/lib/playerContext";
import { formatDuration } from "@/lib/spotify";
import type { SpotifyTrack } from "@/lib/spotify";
import type { AlbumDetail } from "@/types/album";
import AlbumHeader from "@/components/album/AlbumHeader";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import { IoMdShuffle } from "react-icons/io";

export default function AlbumPage() {
  const { id } = useParams<{ id: string }>();
  const { status } = useSession();
  const { playTrack, loadQueue, currentTrack, isPlaying } = usePlayer();
  const [album, setAlbum] = useState<AlbumDetail | null>(null);
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated" || !id) return;

    // sessionStorage 캐시 확인
    const cacheKey = `album:${id}`;
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        const data = JSON.parse(cached);
        setAlbum(data.album);
        setTracks(data.tracks ?? []);
        setLoading(false);
        return;
      }
    } catch {}

    let cancelled = false;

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
        try { sessionStorage.setItem(cacheKey, JSON.stringify(data)); } catch {}
      } catch {}
    };

    fetchAlbum().finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [status, id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin" />
      </div>
    );
  }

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
        <button onClick={handlePlayAll} className="w-14 h-14 rounded-full bg-accent flex items-center justify-center hover:scale-105 active:scale-95 transition-transform">
          <FaPlay size={20} className="text-black ml-1" />
        </button>
        <button onClick={handleShuffle} className="text-lightgray hover:text-white transition-colors">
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
              className={`grid grid-cols-[32px_1fr_60px] items-center gap-3 px-3 py-2 rounded-md cursor-pointer hover:bg-white/5 transition-colors ${isCurrent ? "bg-white/10" : ""}`}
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
                      <Link href={`/artist/${a.id}`} onClick={(e) => e.stopPropagation()} className="hover:underline">
                        {a.name}
                      </Link>
                    </span>
                  ))}
                </p>
              </div>
              <span className="text-xs text-lightgray text-right tabular-nums">{formatDuration(track.duration_ms)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
