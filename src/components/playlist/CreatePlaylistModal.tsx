"use client";

import { useState } from "react";
import { IoClose } from "react-icons/io5";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (playlist: { id: string; name: string }) => void;
}

export default function CreatePlaylistModal({ open, onClose, onCreated }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleCreate = async () => {
    if (!name.trim() || loading) return;

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/playlists/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim() }),
      });

      if (res.ok) {
        const data = await res.json();
        onCreated(data);
        setName("");
        setDescription("");
        setError("");
        onClose();
      } else {
        setError("플레이리스트 생성에 실패했습니다. 다시 시도해주세요.");
      }
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-surface backdrop-blur-2xl backdrop-saturate-[1.8] border border-border rounded-2xl p-6 w-[90%] max-w-[400px] shadow-xl shadow-black/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">새 플레이리스트</h2>
          <button onClick={onClose} aria-label="닫기" className="text-lightgray hover:text-white">
            <IoClose size={20} />
          </button>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          placeholder="플레이리스트 이름"
          autoFocus
          className="w-full px-3 py-2 bg-border rounded-md text-sm text-white placeholder:text-lightgray outline-none mb-3"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="설명 (선택)"
          rows={3}
          className="w-full px-3 py-2 bg-border rounded-md text-sm text-white placeholder:text-lightgray outline-none resize-none mb-4"
        />

        {error && (
          <p className="text-red-400 text-xs mb-3">{error}</p>
        )}

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-lightgray hover:text-white transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim() || loading}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
              name.trim() && !loading
                ? "bg-accent text-black hover:scale-105"
                : "bg-border text-lightgray cursor-not-allowed"
            }`}
          >
            {loading ? "생성 중..." : "만들기"}
          </button>
        </div>
      </div>
    </div>
  );
}
