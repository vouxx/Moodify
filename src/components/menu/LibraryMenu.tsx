"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import { LuLibrary, LuPanelLeftClose, LuPanelLeftOpen, LuPlus } from "react-icons/lu";
import { usePlayer } from "@/lib/playerContext";
import LibraryItems from "./LibraryItems";
import CreatePlaylistModal from "@/components/playlist/CreatePlaylistModal";
import { fetchPreferences, invalidatePreferences } from "@/lib/prefetch";
import { writeCache } from "@/lib/clientCache";
import { setClientCooldown } from "@/lib/cooldown";

interface Playlist {
  id: string;
  name: string;
  image: string | null;
  owner: string;
  tracksTotal: number;
}

const CACHE_KEY = "spotify_playlists";
const LS_KEY = "moodify_playlists"; // localStorage 영구 캐시
const PIN_STORAGE_KEY = "moodify_pinned_playlists";

/** localStorage 또는 이전 sessionStorage에서 플레이리스트 복원 */
function loadLocalPlaylists(): Playlist[] {
  try {
    // 1) localStorage 영구 캐시
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    // 2) 이전 sessionStorage 캐시 (v4 포맷 - raw JSON)
    const oldRaw = sessionStorage.getItem("spotify_playlists_v4");
    if (oldRaw) {
      const parsed = JSON.parse(oldRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // localStorage에도 저장해서 영구 보존
        localStorage.setItem(LS_KEY, oldRaw);
        return parsed;
      }
    }
    return [];
  } catch {
    return [];
  }
}

function saveLocalPlaylists(list: Playlist[]): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  } catch {}
}

export default function LibraryMenu({ collapsed }: { collapsed: boolean }) {
  const { toggleLeftSidebar } = usePlayer();
  const { data: session, status } = useSession();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [fetched, setFetched] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());

  // 1) localStorage에서 핀 + 플레이리스트 즉시 복원
  useEffect(() => {
    try {
      const stored = localStorage.getItem(PIN_STORAGE_KEY);
      if (stored) setPinnedIds(new Set(JSON.parse(stored)));
    } catch {}

    // localStorage 영구 캐시에서 즉시 복원
    const local = loadLocalPlaylists();
    if (local.length > 0) {
      setPlaylists(local);
      setFetched(true);
    }
  }, []);

  // 2) 서버에서 핀 상태 가져와서 동기화
  useEffect(() => {
    if (status !== "authenticated") return;
    fetchPreferences()
      .then((data: any) => {
        const pins: string[] = data?.preferences?.pinnedPlaylists ?? [];
        if (pins.length > 0) {
          setPinnedIds(new Set(pins));
          localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(pins));
        }
      })
      .catch(() => {});
  }, [status]);

  // 플레이리스트 삭제 이벤트 수신
  useEffect(() => {
    const handler = (e: Event) => {
      const deletedId = (e as CustomEvent).detail;
      setPlaylists((prev) => {
        const updated = prev.filter((p) => p.id !== deletedId);
        saveLocalPlaylists(updated);
        writeCache(CACHE_KEY, updated);
        return updated;
      });
      setPinnedIds((prev) => {
        const next = new Set(prev);
        next.delete(deletedId);
        localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify([...next]));
        return next;
      });
    };
    window.addEventListener("playlist-deleted", handler);
    return () => window.removeEventListener("playlist-deleted", handler);
  }, []);

  // 곡 추가 이벤트 수신 — 곡 수를 바로 반영
  useEffect(() => {
    const handler = (e: Event) => {
      const { id: playlistId, delta } = (e as CustomEvent<{ id: string; delta: number }>).detail ?? {};
      if (!playlistId || !delta) return;
      setPlaylists((prev) =>
        prev.map((p) => (p.id === playlistId ? { ...p, tracksTotal: Math.max(0, p.tracksTotal + delta) } : p))
      );
    };
    window.addEventListener("playlist-tracks-changed", handler);
    return () => window.removeEventListener("playlist-tracks-changed", handler);
  }, []);

  // 3) API에서 최신 데이터 가져옴 (백그라운드 갱신)
  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;

    fetch("/api/playlists")
      .then((res) => {
        if (res.status === 429) { setClientCooldown(); }
        if (!res.ok) throw new Error(`playlists ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const list: Playlist[] = data.playlists ?? [];
        if (data.retry) {
          // 서버가 Spotify 호출 실패를 빈 목록(retry)으로 알린 경우: 기존 데이터 유지
          setFetchError(true);
          setFetched(true);
          return;
        }
        // 성공 응답은 빈 목록이어도 그대로 반영 (다른 계정의 캐시가 남지 않도록)
        setFetchError(false);
        setPlaylists(list);
        setFetched(true);
        writeCache(CACHE_KEY, list);
        saveLocalPlaylists(list);
      })
      .catch(() => {
        if (cancelled) return;
        setFetchError(true);
        setFetched(true);
      });
    return () => { cancelled = true; };
  }, [status]);

  const togglePin = useCallback((playlistId: string) => {
    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(playlistId)) {
        next.delete(playlistId);
      } else {
        next.add(playlistId);
      }

      const arr = [...next];

      // localStorage에 즉시 저장 (새로고침해도 유지)
      localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(arr));

      // 서버에도 저장 (백그라운드)
      fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinnedPlaylists: arr }),
      })
        .then((res) => { if (res.ok) invalidatePreferences(); })
        .catch(() => {});

      return next;
    });
  }, []);

  // 핀된 플레이리스트를 상단에 정렬
  const sortedPlaylists = [...playlists].sort((a, b) => {
    const aPinned = pinnedIds.has(a.id);
    const bPinned = pinnedIds.has(b.id);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    return 0;
  });

  const showLoading = playlists.length === 0 && !fetched && status !== "unauthenticated";

  return (
    <div className={`text-left w-full flex-1 min-h-0 flex flex-col ${collapsed ? 'px-2 pt-2' : 'mt-2'}`}>
      <div className={`text-lightgray text-sm shrink-0 ${collapsed ? '' : 'p-1.5'}`}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-1">
            <div className="w-full h-px bg-white/10 mb-1" />
            <button
              onClick={toggleLeftSidebar}
              aria-label="사이드바 펼치기"
              className="w-10 h-10 flex items-center justify-center rounded-lg text-lightgray hover:text-white hover:bg-white/5 transition-all"
            >
              <LuPanelLeftOpen className="text-xl" />
            </button>
            <span className="w-10 h-10 flex items-center justify-center rounded-lg text-lightgray hover:text-white hover:bg-white/5 transition-all cursor-default">
              <LuLibrary className="text-xl" />
            </span>
          </div>
        ) : (
          <div className="flex flex-row items-center justify-between h-10 leading-10">
            <span className="flex flex-row items-center text-lightgray">
              <LuLibrary className="text-lg shrink-0" />
              <span className="ml-2">플레이리스트</span>
            </span>
            <div className="flex items-center">
              {status === "authenticated" && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="text-lightgray hover:text-white p-1 transition-colors"
                  title="새 플레이리스트"
                >
                  <LuPlus className="text-xl" />
                </button>
              )}
              <div className="max-w-0 overflow-hidden group-hover/sidebar:max-w-[32px] transition-all duration-300 ease-in-out flex items-center">
                <button
                  onClick={toggleLeftSidebar}
                  aria-label="사이드바 접기"
                  className="text-lightgray hover:text-white p-1 transition-colors"
                >
                  <LuPanelLeftClose className="text-xl" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none">
        {showLoading && !collapsed && (
          <div className="text-lightgray text-sm p-1.5">로딩 중...</div>
        )}

        {fetched && playlists.length === 0 && !collapsed && (
          <div className="text-lightgray text-sm p-1.5">
            {fetchError ? "불러오기 실패. 잠시 후 다시 시도해주세요." : "플레이리스트가 없습니다"}
          </div>
        )}

        {sortedPlaylists.map((pl) => (
          <LibraryItems
            key={pl.id}
            id={pl.id}
            coverimg={pl.image}
            plname={pl.name}
            tracksTotal={pl.tracksTotal}
            collapsed={collapsed}
            isPinned={pinnedIds.has(pl.id)}
            onTogglePin={() => togglePin(pl.id)}
          />
        ))}
      </div>
      <CreatePlaylistModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={(pl) => {
          setPlaylists((prev) => {
            const updated = [{ id: pl.id, name: pl.name, image: null, owner: "", tracksTotal: 0 }, ...prev];
            saveLocalPlaylists(updated);
            writeCache(CACHE_KEY, updated);
            return updated;
          });
        }}
      />
    </div>
  );
}
