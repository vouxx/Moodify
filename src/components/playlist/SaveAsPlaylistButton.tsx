"use client";

import { useState } from "react";
import { IoListOutline } from "react-icons/io5";
import { useToast } from "@/components/common/Toast";
import CreatePlaylistModal from "./CreatePlaylistModal";
import type { SpotifyTrack } from "@/lib/spotify";

interface Props {
  tracks: SpotifyTrack[];
}

export default function SaveAsPlaylistButton({ tracks }: Props) {
  const { showToast } = useToast();
  const [showModal, setShowModal] = useState(false);

  if (tracks.length === 0) return null;

  const handleCreated = async (playlist: { id: string; name: string }) => {
    try {
      const uris = tracks.map((t) => t.uri);
      const res = await fetch(`/api/playlists/${playlist.id}/tracks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uris }),
      });

      if (res.ok) {
        showToast(`"${playlist.name}" 플레이리스트가 생성되었습니다`);
      } else {
        showToast("트랙 추가에 실패했습니다");
      }
    } catch {
      showToast("오류가 발생했습니다");
    }
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm text-lightgray hover:text-white border border-[#3a3a3a] hover:border-white/30 transition-all"
      >
        <IoListOutline size={16} />
        플레이리스트로 저장
      </button>
      <CreatePlaylistModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onCreated={handleCreated}
      />
    </>
  );
}
