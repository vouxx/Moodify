"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MdPlaylistAdd } from "react-icons/md";
import { useToast } from "@/components/common/Toast";

type PlaylistOption = { id: string; name: string };

const MENU_WIDTH = 220;
const MENU_MAX_HEIGHT = 280;
const LIST_TTL_MS = 60_000;

// 여러 행의 버튼이 같은 목록을 공유한다 (버튼마다 따로 불러오지 않도록)
let _listPromise: Promise<PlaylistOption[]> | null = null;
let _listFetchedAt = 0;

/** 사이드바가 저장해 둔 목록 — 서버 응답을 기다리는 동안 먼저 보여준다 */
function readSavedPlaylists(): PlaylistOption[] | null {
  try {
    const parsed = JSON.parse(localStorage.getItem("moodify_playlists") ?? "null");
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return parsed.filter((p) => p?.id && p?.name).map((p) => ({ id: p.id, name: p.name }));
  } catch {
    return null;
  }
}

function loadMyPlaylists(): Promise<PlaylistOption[]> {
  if (_listPromise && Date.now() - _listFetchedAt < LIST_TTL_MS) return _listPromise;
  _listFetchedAt = Date.now();
  _listPromise = fetch("/api/playlists")
    .then((res) => {
      if (!res.ok) throw new Error(String(res.status));
      return res.json();
    })
    .then((data) =>
      // /api/playlists는 내가 만든(수정 가능한) 플레이리스트만 돌려준다
      ((data?.playlists ?? []) as PlaylistOption[]).map((p) => ({ id: p.id, name: p.name }))
    )
    .catch((err) => {
      _listPromise = null; // 실패는 캐시하지 않는다
      throw err;
    });
  return _listPromise;
}

/**
 * 곡을 내 플레이리스트에 추가하는 버튼.
 * 메뉴는 스크롤 영역에 잘리지 않도록 body에 fixed로 띄운다.
 */
export default function AddToPlaylistButton({
  uri,
  className = "",
  size = 18,
}: {
  uri: string;
  className?: string;
  size?: number;
}) {
  const { showToast } = useToast();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [playlists, setPlaylists] = useState<PlaylistOption[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);

  const close = () => setOpen(false);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (open) {
      close();
      return;
    }
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    // 아래 공간이 부족하면 위로, 오른쪽 끝에 맞추되 화면 밖으로 나가지 않게
    const below = window.innerHeight - rect.bottom;
    const top = below < MENU_MAX_HEIGHT + 16 ? Math.max(8, rect.top - MENU_MAX_HEIGHT - 4) : rect.bottom + 4;
    const left = Math.min(Math.max(8, rect.right - MENU_WIDTH), window.innerWidth - MENU_WIDTH - 8);
    setPos({ top, left });
    setOpen(true);
    setLoadFailed(false);
    if (playlists === null) setPlaylists(readSavedPlaylists());
    loadMyPlaylists()
      .then(setPlaylists)
      .catch(() => setLoadFailed(true));
  };

  // Esc로 닫기, 스크롤·리사이즈 시 위치가 어긋나므로 닫기
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  const add = async (playlist: PlaylistOption) => {
    if (addingId) return;
    setAddingId(playlist.id);
    try {
      const res = await fetch(`/api/playlists/${playlist.id}/tracks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uris: [uri] }),
      });
      if (res.ok) {
        showToast(`'${playlist.name}'에 추가했어`);
        // 사이드바·모바일 보관함의 곡 수를 바로 맞춘다
        window.dispatchEvent(new CustomEvent("playlist-tracks-changed", { detail: { id: playlist.id, delta: 1 } }));
        close();
      } else {
        showToast(res.status === 429 ? "요청이 많아. 잠시 후 다시 시도해줘" : "추가하지 못했어. 다시 시도해줘");
      }
    } catch {
      showToast("추가하지 못했어. 다시 시도해줘");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label="플레이리스트에 추가"
        aria-haspopup="menu"
        aria-expanded={open}
        title="플레이리스트에 추가"
        onClick={toggle}
        onKeyDown={(e) => e.stopPropagation()}
        className={`flex items-center justify-center w-7 h-7 rounded-full text-lightgray hover:text-white hover:bg-white/10 transition-colors flex-shrink-0 ${className}`}
      >
        <MdPlaylistAdd size={size} />
      </button>

      {open && pos && typeof document !== "undefined" &&
        createPortal(
          <>
            <div className="fixed inset-0 z-[90]" onClick={(e) => { e.stopPropagation(); close(); }} />
            <div
              role="menu"
              aria-label="플레이리스트 선택"
              onClick={(e) => e.stopPropagation()}
              style={{ top: pos.top, left: pos.left, width: MENU_WIDTH, maxHeight: MENU_MAX_HEIGHT }}
              className="fixed z-[91] overflow-y-auto bg-surface backdrop-blur-2xl backdrop-saturate-[1.8] border border-border rounded-2xl shadow-2xl shadow-black/20 py-1 scrollbar-thin"
            >
              <p className="px-3 pt-2 pb-1 text-[11px] font-semibold text-lightgray">플레이리스트에 추가</p>
              {loadFailed ? (
                <p className="px-3 py-3 text-xs text-lightgray">목록을 불러오지 못했어</p>
              ) : playlists === null ? (
                <p className="px-3 py-3 text-xs text-lightgray">불러오는 중...</p>
              ) : playlists.length === 0 ? (
                <p className="px-3 py-3 text-xs text-lightgray">내가 만든 플레이리스트가 없어. 먼저 하나 만들어줘</p>
              ) : (
                playlists.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="menuitem"
                    disabled={addingId !== null}
                    onClick={() => add(p)}
                    className="w-full text-left px-3 py-2 text-sm text-white hover:bg-white/5 transition-colors truncate disabled:opacity-50"
                  >
                    {addingId === p.id ? "추가하는 중..." : p.name}
                  </button>
                ))
              )}
            </div>
          </>,
          document.body
        )}
    </>
  );
}
