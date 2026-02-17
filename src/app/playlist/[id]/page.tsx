"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePlayer } from "@/lib/playerContext";
import PlaylistHeader from "@/components/playlist/PlaylistHeader";
import PlaylistActionBar from "@/components/playlist/PlaylistActionBar";
import PlaylistTrackTable from "@/components/playlist/PlaylistTrackTable";
import type { PlaylistDetail } from "@/types/playlist";
import type { SpotifyTrack } from "@/lib/spotify";

interface PlaylistTrackItem extends SpotifyTrack {
  added_at?: string;
}

export default function PlaylistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { status } = useSession();
  const { playTrack } = usePlayer();

  const [playlist, setPlaylist] = useState<PlaylistDetail | null>(null);
  const [tracks, setTracks] = useState<PlaylistTrackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "authenticated" || !id) return;

    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetch(`/api/playlists/${id}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          if (res.status === 429) throw new Error("요청이 너무 많습니다. 잠시 후 다시 시도해주세요.");
          throw new Error("fetch failed");
        }
        return res.json();
      })
      .then((data) => {
        setPlaylist(data.playlist);
        setTracks(data.tracks);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "플레이리스트를 불러올 수 없습니다.");
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [id, status]);

  const handlePlayAll = useCallback(() => {
    if (tracks.length === 0) return;
    playTrack(tracks[0], tracks);
  }, [tracks, playTrack]);

  const handleShuffle = useCallback(() => {
    if (tracks.length === 0) return;
    const shuffled = [...tracks];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    playTrack(shuffled[0], shuffled);
  }, [tracks, playTrack]);

  const handleTrackPlay = useCallback(
    (track: SpotifyTrack) => {
      playTrack(track, tracks);
    },
    [tracks, playTrack]
  );

  if (status === "loading" || loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin mb-4" />
        <p className="text-lightgray text-sm">로딩 중...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <p className="text-lightgray">로그인이 필요합니다</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <p className="text-[#ff6b6b]">{error}</p>
      </div>
    );
  }

  if (!playlist) return null;

  return (
    <div className="pb-4">
      <PlaylistHeader playlist={playlist} />
      <PlaylistActionBar onPlayAll={handlePlayAll} onShuffle={handleShuffle} />
      <PlaylistTrackTable tracks={tracks} onPlay={handleTrackPlay} />
    </div>
  );
}
