"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePlayer } from "@/lib/playerContext";
import PlaylistHeader from "@/components/playlist/PlaylistHeader";
import PlaylistActionBar from "@/components/playlist/PlaylistActionBar";
import PlaylistTrackTable from "@/components/playlist/PlaylistTrackTable";
import PlaylistRecommendations from "@/components/playlist/PlaylistRecommendations";
import type { PlaylistDetail } from "@/types/playlist";
import type { SpotifyTrack } from "@/lib/spotify";
import { writeCache } from "@/lib/clientCache";
import { shuffle } from "@/lib/utils";

interface PlaylistTrackItem extends SpotifyTrack {
  added_at?: string;
}

export default function PlaylistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { status } = useSession();
  const { playTrack, setRightPanelTab, setAnalysisData } = usePlayer();

  const [playlist, setPlaylist] = useState<PlaylistDetail | null>(null);
  const [tracks, setTracks] = useState<PlaylistTrackItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated" || !id) return;

    const cacheKey = `playlist:${id}`;

    let cancelled = false;

    const fetchPlaylist = async (retries = 2): Promise<void> => {
      try {
        const res = await fetch(`/api/playlists/${id}`);
        if (cancelled) return;
        if (res.status === 429 && retries > 0) {
          await new Promise((r) => setTimeout(r, 3000));
          if (!cancelled) return fetchPlaylist(retries - 1);
          return;
        }
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        setPlaylist(data.playlist);
        setTracks(data.tracks ?? []);
        writeCache(cacheKey, data);
      } catch {}
    };

    fetchPlaylist().finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [status, id]);

  // 페이지 떠날 때 분석 패널 정리
  useEffect(() => {
    return () => {
      setAnalysisData(null);
      setRightPanelTab("queue");
    };
  }, [setAnalysisData, setRightPanelTab]);

  const handlePlayAll = () => {
    if (tracks.length > 0) playTrack(tracks[0], tracks);
  };

  const handleShuffle = () => {
    if (tracks.length > 0) {
      const shuffled = shuffle(tracks);
      playTrack(shuffled[0], shuffled);
    }
  };

  const handleTrackPlay = (track: SpotifyTrack) => {
    playTrack(track, tracks);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!playlist) {
    return <p className="text-lightgray text-center mt-20">플레이리스트를 불러올 수 없습니다</p>;
  }

  return (
    <div className="pb-4">
      <PlaylistHeader playlist={playlist} />
      <PlaylistActionBar onPlayAll={handlePlayAll} onShuffle={handleShuffle} tracks={tracks} />
      <PlaylistTrackTable tracks={tracks} onPlay={handleTrackPlay} />
      {tracks.length >= 3 && <PlaylistRecommendations playlistId={id} tracks={tracks} />}
    </div>
  );
}
