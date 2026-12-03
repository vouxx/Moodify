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
import LoginRequired from "@/components/common/LoginRequired";
import { useToast } from "@/components/common/Toast";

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
  const [loadError, setLoadError] = useState<"rate" | "notfound" | "forbidden" | "error" | null>(null);
  const { showToast } = useToast();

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
            return;
          }
          setLoadError("rate");
          return;
        }
        if (!res.ok) {
          setLoadError(
            res.status === 404 ? "notfound" : res.status === 401 || res.status === 403 ? "forbidden" : "error"
          );
          return;
        }
        const data = await res.json();
        if (cancelled) return;

        setLoadError(null);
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
            // state에 이미 들어간 data.playlist 객체를 직접 수정하지 않도록 복사
            const fullResult = {
              playlist: {
                ...data.playlist,
                totalDurationMs: allTracks.reduce(
                  (sum: number, t: PlaylistTrackItem) => sum + t.duration_ms, 0,
                ),
              },
              tracks: allTracks,
            };
            writeCache(cacheKey, fullResult);
          } catch {
            // 추가 로딩 실패해도 첫 페이지는 유지
          } finally {
            if (!cancelled) setLoadingMore(false);
          }
        } else {
          writeCache(cacheKey, data);
        }
      } catch {
        if (!cancelled) setLoadError("error");
      }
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
      } else {
        showToast("플레이리스트를 삭제하지 못했어요");
      }
    } catch {
      showToast("플레이리스트를 삭제하지 못했어요");
    }
  };

  if (status === "unauthenticated") return <LoginRequired message="플레이리스트를 보려면 Spotify 로그인이 필요해" />;
  if (loading) return <PlaylistSkeleton />;

  if (!playlist) {
    const errorMessage =
      loadError === "notfound" ? "플레이리스트를 찾을 수 없어요"
      : loadError === "forbidden" ? "이 플레이리스트를 볼 수 있는 권한이 없어요. 다시 로그인해 보세요"
      : loadError === "rate" ? "Spotify 요청이 너무 많아서 잠시 쉬고 있어요"
      : "플레이리스트를 불러오지 못했어요";
    return (
      <div className="text-center mt-20">
        <p className="text-lightgray mb-3">{errorMessage}</p>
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
      <PlaylistTrackTable key={id} tracks={tracks} onPlay={handleTrackPlay} />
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
