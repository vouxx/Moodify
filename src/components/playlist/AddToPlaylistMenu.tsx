"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { IoAdd, IoMusicalNotes } from "react-icons/io5";
import { useToast } from "@/components/common/Toast";
import CreatePlaylistModal from "./CreatePlaylistModal";

interface Playlist {
  id: string;
  name: string;
  image: string | null;
}

interface Props {
  trackUri: string;
  open: boolean;
  onClose: () => void;
}

export default function AddToPlaylistMenu({ trackUri, open, onClose }: Props) {
  const { data: session } = useSession();
  const { showToast } = useToast();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !session?.accessToken) return;

    fetch("/api/playlists")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.playlists) setPlaylists(data.playlists);
      })
      .catch(() => {});
  }, [open, session?.accessToken]);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, onClose]);

  if (!open) return null;

  const handleAddToPlaylist = async (playlistId: string, playlistName: string) => {
    try {
      const res = await fetch(`/api/playlists/${playlistId}/tracks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uris: [trackUri] }),
      });

      if (res.ok) {
        showToast(`"${playlistName}"에 추가했습니다`);
      } else {
        showToast("추가에 실패했습니다");
      }
    } catch {
      showToast("추가에 실패했습니다");
    }
    onClose();
  };

  const handleCreated = async (playlist: { id: string; name: string }) => {
    await handleAddToPlaylist(playlist.id, playlist.name);
  };

  return (
    <>
      <div
        ref={menuRef}
        className="absolute right-0 top-full mt-1 w-56 bg-surface backdrop-blur-2xl backdrop-saturate-[1.8] border border-border rounded-2xl shadow-lg shadow-black/10 z-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-2">
          <button
            onClick={() => setShowCreate(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-white/10 transition-colors text-sm"
          >
            <IoAdd size={18} />
            새 플레이리스트에 추가
          </button>
        </div>
        <div className="border-t border-border max-h-[200px] overflow-y-auto scrollbar-thin">
          {playlists.map((pl) => (
            <button
              key={pl.id}
              onClick={() => handleAddToPlaylist(pl.id, pl.name)}
              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 transition-colors text-sm text-left"
            >
              <IoMusicalNotes size={14} className="text-lightgray flex-shrink-0" />
              <span className="truncate">{pl.name}</span>
            </button>
          ))}
        </div>
      </div>
      <CreatePlaylistModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={handleCreated}
      />
    </>
  );
}
