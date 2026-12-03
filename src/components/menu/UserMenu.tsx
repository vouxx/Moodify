'use client'
import { signOut } from "next-auth/react";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { LuUser, LuExternalLink, LuPencil, LuCheck, LuX, LuInfo } from "react-icons/lu";
import { clearUserStorage } from "@/lib/clientStorage";
import { fetchPreferences, invalidatePreferences } from "@/lib/prefetch";

export default function UserMenu({ session }: { session: any }) {
  const router = useRouter();
  const [menuToggle, setMenuToggle] = useState(false);
  const [nickname, setNickname] = useState<string | undefined>();
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // 닉네임 로드
  useEffect(() => {
    // 공유 캐시 사용 — 같은 화면의 다른 컴포넌트와 요청을 합친다
    fetchPreferences()
      .then((data: any) => {
        setNickname(data?.preferences?.moodyProfile?.nickname || undefined);
      })
      .catch(() => {});
  }, []);

  // 온보딩 등에서 닉네임 변경 시 즉시 반영
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) setNickname(detail);
    };
    window.addEventListener("nickname-updated", handler);
    return () => window.removeEventListener("nickname-updated", handler);
  }, []);

  // 외부 클릭 시 메뉴 닫기
  useEffect(() => {
    if (!menuToggle) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuToggle(false);
        setEditing(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuToggle]);

  // 편집 모드 시 input 포커스
  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const displayName = nickname || session.user?.name;

  const startEditing = () => {
    setEditValue(nickname || "");
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setEditValue("");
  };

  const saveNickname = async () => {
    setSaving(true);
    try {
      const newNickname = editValue.trim() || undefined;
      const res = await fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moodyProfile: { nickname: newNickname || null } }),
      });
      // 저장 실패 시 편집 상태를 유지 (성공한 것처럼 보이지 않도록)
      if (!res.ok) return;
      invalidatePreferences();
      setNickname(newNickname);
      setEditing(false);
      // 다른 컴포넌트에도 반영
      window.dispatchEvent(new CustomEvent("nickname-updated", { detail: newNickname }));
    } catch {} finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setMenuToggle(!menuToggle)}
        aria-label="사용자 메뉴"
        aria-expanded={menuToggle}
        className="flex justify-center items-center w-8 h-8 rounded-full bg-lineblack hover:bg-border transition-colors cursor-pointer"
      >
        <LuUser size={16} className='text-lightgray'/>
      </button>

      <div className={`absolute right-0 top-11 w-[220px] p-1.5 glass-panel z-20 transition-all duration-200 ease-out origin-top-right ${menuToggle ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`}>
        <div className="px-3 py-2 mb-1 border-b border-white/10">
          <p className="text-sm text-white truncate">{displayName}</p>
          <p className="text-xs text-lightgray truncate">{session.user?.email}</p>
        </div>

        {/* 닉네임 변경 */}
        {editing ? (
          <div className="px-2 py-1.5">
            <p className="text-xs text-lightgray mb-1.5 px-1">Moody가 뭐라고 부를까?</p>
            <div className="flex items-center gap-1.5">
              <input
                ref={inputRef}
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveNickname();
                  if (e.key === "Escape") cancelEditing();
                }}
                placeholder="뭐라고 부를까?"
                maxLength={16}
                className="flex-1 min-w-0 px-2.5 py-1.5 text-sm bg-lineblack border border-border rounded-lg text-white placeholder-lightgray/50 outline-none focus:border-pink/30"
              />
              <button
                onClick={saveNickname}
                disabled={saving}
                aria-label="닉네임 저장"
                className="p-1.5 rounded-lg text-pink hover:bg-white/5 transition-colors"
              >
                <LuCheck size={16} />
              </button>
              <button
                onClick={cancelEditing}
                aria-label="닉네임 편집 취소"
                className="p-1.5 rounded-lg text-lightgray hover:bg-white/5 transition-colors"
              >
                <LuX size={16} />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={startEditing}
            className="flex justify-between items-center w-full h-9 px-3 text-sm text-lightgray hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            Moody가 부르는 이름
            <LuPencil size={14} />
          </button>
        )}

        <button
          onClick={() => {
            setMenuToggle(false);
            router.push("/about");
          }}
          className="flex justify-between items-center w-full h-9 px-3 text-sm text-lightgray hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        >
          About
          <LuInfo size={14} />
        </button>

        <button
          onClick={() => {
            // 이전 계정의 플레이리스트/재생 큐/검색 기록이 다음 계정에 보이지 않도록 정리 (테마는 유지)
            clearUserStorage();
            signOut();
          }}
          className="flex justify-between items-center w-full h-9 px-3 text-sm text-lightgray hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        >
          로그아웃
          <LuExternalLink size={14} />
        </button>
      </div>
    </div>
  );
}
