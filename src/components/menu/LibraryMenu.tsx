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

    const controller = new AbortController();

    setFetchError(false);

    fetch("/api/playlists", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const list = data.playlists ?? [];
        setPlaylists(list);
        setFetchError(false);
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(list));
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        // sessionStorage에 캐시가 있으면 에러 무시 (429 등)
        try {
          const cached = sessionStorage.getItem(CACHE_KEY);
          if (cached) {
            setPlaylists(JSON.parse(cached));
            return;
          }
        } catch {}
        console.error("[LibraryMenu] Failed to fetch playlists:", err);
        setFetchError(true);
      })
      .finally(() => setFetched(true));

    return () => controller.abort();
  }, [status]);

  const showLoading = playlists.length === 0 && !fetched && status !== "unauthenticated";

  return (
    <div className={`text-left w-full flex-1 min-h-0 mt-2 flex flex-col ${collapsed ? 'p-1' : 'p-1.5'}`}>
      <div className={`text-lightgray text-sm shrink-0 ${collapsed ? 'px-2' : 'p-1.5'}`}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-1">
            <button
              onClick={toggleLeftSidebar}
              className="w-10 h-10 flex items-center justify-center text-lightgray hover:text-white transition-colors"
            >
              <TbLayoutSidebarLeftExpandFilled className="text-xl" />
            </button>
            <span className="w-10 h-10 flex items-center justify-center text-lightgray hover:text-white transition-colors cursor-default">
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
