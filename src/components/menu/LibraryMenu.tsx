"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { LuLibrary } from "react-icons/lu";
import { TbLayoutSidebarLeftCollapseFilled, TbLayoutSidebarLeftExpandFilled } from "react-icons/tb";
import { IoAdd } from "react-icons/io5";
import { usePlayer } from "@/lib/playerContext";
import LibraryItems from "./LibraryItems";
import CreatePlaylistModal from "@/components/playlist/CreatePlaylistModal";

interface Playlist {
  id: string;
  name: string;
  image: string | null;
  owner: string;
  tracksTotal: number;
}

const CACHE_KEY = "spotify_playlists";

export default function LibraryMenu({ collapsed }: { collapsed: boolean }) {
  const { toggleLeftSidebar } = usePlayer();
  const { data: session, status } = useSession();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [fetched, setFetched] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) setPlaylists(JSON.parse(cached));
    } catch {}
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout>;
    setFetchError(false);

    // sessionStorage에 캐시가 있으면 fetch 안 함
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const list = JSON.parse(cached);
        if (list.length > 0) { setPlaylists(list); setFetched(true); return; }
      }
    } catch {}

    fetch("/api/playlists")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const list: Playlist[] = data.playlists ?? [];
        if (list.length > 0) {
          setPlaylists(list);
          setFetched(true);
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(list));
        } else if (data.retry) {
          // 1회만 재시도
          retryTimer = setTimeout(() => {
            if (cancelled) return;
            fetch("/api/playlists")
              .then((r) => r.json())
              .then((d) => {
                if (cancelled) return;
                const l: Playlist[] = d.playlists ?? [];
                if (l.length > 0) {
                  setPlaylists(l);
                  sessionStorage.setItem(CACHE_KEY, JSON.stringify(l));
                }
                setFetched(true);
              })
              .catch(() => { if (!cancelled) { setFetchError(true); setFetched(true); } });
          }, 3000);
        } else {
          setFetched(true);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setFetchError(true);
        setFetched(true);
      });
    return () => { cancelled = true; clearTimeout(retryTimer); };
  }, [status]);

  const showLoading = playlists.length === 0 && !fetched && status !== "unauthenticated";

  return (
    <div className={`text-left w-full flex-1 min-h-0 flex flex-col ${collapsed ? 'px-2 pt-2' : 'mt-2'}`}>
      <div className={`text-lightgray text-sm shrink-0 ${collapsed ? '' : 'p-1.5'}`}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-1">
            <div className="w-full h-px bg-white/10 mb-1" />
            <button
              onClick={toggleLeftSidebar}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-lightgray hover:text-white hover:bg-white/5 transition-all"
            >
              <TbLayoutSidebarLeftExpandFilled className="text-xl" />
            </button>
            <span className="w-10 h-10 flex items-center justify-center rounded-lg text-lightgray hover:text-white hover:bg-white/5 transition-all cursor-default">
              <LuLibrary className="text-xl" />
            </span>
          </div>
        ) : (
          <div className="flex flex-row items-center justify-between h-10 leading-10">
            <span className="flex flex-row items-center text-lightgray">
              <LuLibrary className="text-lg shrink-0" />
              <span className="ml-2">라이브러리</span>
            </span>
            <div className="flex items-center">
              {status === "authenticated" && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="text-lightgray hover:text-white p-1 transition-colors"
                  title="새 플레이리스트"
                >
                  <IoAdd className="text-xl" />
                </button>
              )}
              <div className="max-w-0 overflow-hidden group-hover/sidebar:max-w-[32px] transition-all duration-300 ease-in-out flex items-center">
                <button
                  onClick={toggleLeftSidebar}
                  className="text-lightgray hover:text-white p-1 transition-colors"
                >
                  <TbLayoutSidebarLeftCollapseFilled className="text-xl" />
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

        {playlists.map((pl) => (
          <LibraryItems
            key={pl.id}
            id={pl.id}
            coverimg={pl.image}
            plname={pl.name}
            listattr="플레이리스트"
            usename={pl.owner}
            collapsed={collapsed}
          />
        ))}
      </div>
      <CreatePlaylistModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={(pl) => {
          setPlaylists((prev) => [{ id: pl.id, name: pl.name, image: null, owner: "", tracksTotal: 0 }, ...prev]);
        }}
      />
    </div>
  );
}
