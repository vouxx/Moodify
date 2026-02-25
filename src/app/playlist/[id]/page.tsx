"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePlayer } from "@/lib/playerContext";
import PlaylistHeader from "@/components/playlist/PlaylistHeader";
import PlaylistActionBar from "@/components/playlist/PlaylistActionBar";
import PlaylistTrackTable from "@/components/playlist/PlaylistTrackTable";
import PlaylistRecommendations from "@/components/playlist/PlaylistRecommendations";
import type { PlaylistDetail } from "@/types/playlist";
import type { SpotifyTrack } from "@/lib/spotify";
import { readCache, writeCache } from "@/lib/clientCache";
import { shuffle } from "@/lib/utils";
import { PlaylistSkeleton } from "@/components/common/Skeleton";

interface PlaylistTrackItem extends SpotifyTrack {
  added_at?: string;
}

export default function PlaylistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { status } = useSession();
  const { playTrack, setRightPanelTab, setAnalysisData } = usePlayer();

  const [playlist, setPlaylist] = useState<PlaylistDetail | null>(null);
  const [tracks, setTracks] = useState<PlaylistTrackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (status !== "authenticated" || !id) return;

    const cacheKey = `playlist:${id}`;

    // 캐시 즉시 표시
    const cached = readCache<{ playlist: PlaylistDetail; tracks: PlaylistTrackItem[] }>(cacheKey);
    if (cached) {
      setPlaylist(cached.playlist);
      setTracks(cached.tracks ?? []);
      setLoading(false);
    }

    let cancelled = false;

    const fetchPlaylist = async (retries = 3): Promise<void> => {
      try {
        const res = await fetch(`/api/playlists/${id}`);
        if (cancelled) return;
        if (res.status === 429) {
          // 캐시 있으면 그냥 캐시 사용, 없으면 재시도
          if (cached) return;
          if (retries > 0) {
            await new Promise((r) => setTimeout(r, 3000));
            if (!cancelled) return fetchPlaylist(retries - 1);
          }
          return;
        }
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;

        setPlaylist(data.playlist);
        setTracks(data.tracks ?? []);
        setLoading(false);

        // 나머지 트랙이 있으면 백그라운드에서 가져오기
        if (data.hasMore && data.nextUrl) {
          setLoadingMore(true);
          try {
            const moreRes = await fetch(`/api/playlists/${id}?after=${encodeURIComponent(data.nextUrl)}`);
            if (cancelled || !moreRes.ok) return;
            const moreData = await moreRes.json();
            if (cancelled) return;

            const allTracks = [...(data.tracks ?? []), ...(moreData.tracks ?? [])];
            setTracks(allTracks);

            // 전체 데이터 캐시
            const fullResult = {
              playlist: data.playlist,
              tracks: allTracks,
            };
            fullResult.playlist.totalDurationMs = allTracks.reduce(
              (sum: number, t: PlaylistTrackItem) => sum + t.duration_ms, 0,
            );
            writeCache(cacheKey, fullResult);
          } catch {
            // 추가 로딩 실패해도 첫 페이지는 유지
          } finally {
            if (!cancelled) setLoadingMore(false);
          }
        } else {
          writeCache(cacheKey, data);
        }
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

  const handleDelete = async () => {
    if (!confirm("이 플레이리스트를 삭제하시겠습니까?")) return;
    try {
      const res = await fetch(`/api/playlists/${id}/unfollow`, { method: "DELETE" });
      if (res.ok) {
        window.dispatchEvent(new CustomEvent("playlist-deleted", { detail: id }));
        router.push("/");
      }
    } catch {}
  };

  if (loading) return <PlaylistSkeleton />;

  if (!playlist) {
    return (
      <div className="text-center mt-20">
        <p className="text-lightgray mb-3">Spotify 요청이 너무 많아서 잠시 쉬고 있어요</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-full text-sm bg-white/10 hover:bg-white/20 transition-colors"
        >
          다시 시도
        </button>
      </div>
    );
  }

  return (
    <div className="pb-4">
      <PlaylistHeader playlist={playlist} />
      <PlaylistActionBar onPlayAll={handlePlayAll} onShuffle={handleShuffle} tracks={tracks} onDelete={handleDelete} />
      <PlaylistTrackTable tracks={tracks} onPlay={handleTrackPlay} />
      {loadingMore && (
        <div className="flex items-center justify-center py-4">
          <div className="w-5 h-5 border-2 border-lightgray border-t-white rounded-full animate-spin mr-2" />
          <span className="text-xs text-lightgray">나머지 트랙 불러오는 중...</span>
        </div>
      )}
      {tracks.length >= 3 && <PlaylistRecommendations playlistId={id} tracks={tracks} />}
    </div>
  );
}
