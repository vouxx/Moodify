"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { IoClose } from "react-icons/io5";
import { MdMusicNote } from "react-icons/md";
import { readCache, writeCache } from "@/lib/clientCache";

interface Playlist {
  id: string;
  name: string;
  image: string | null;
  tracksTotal: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function MobileLibrary({ open, onClose }: Props) {
  const { status } = useSession();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);

  useEffect(() => {
    if (!open || status !== "authenticated") return;

    // 캐시 우선 표시
    const cached = readCache<Playlist[]>("spotify_playlists");
    if (cached) setPlaylists(cached);

    // 항상 최신 데이터 가져옴
    fetch("/api/playlists")
      .then((r) => r.json())
      .then((data) => {
        const list = data.playlists ?? [];
        if (list.length > 0) {
          setPlaylists(list);
          writeCache("spotify_playlists", list);
        }
      })
      .catch(() => {});
  }, [open, status]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col">
      {/* 배경 */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* 시트 */}
      <div className="relative mt-auto bg-[#1a1825] rounded-t-2xl max-h-[75vh] flex flex-col animate-slide-up">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 shrink-0">
          <h2 className="text-base font-bold">내 플레이리스트</h2>
          <button onClick={onClose} className="text-lightgray hover:text-white p-1">
            <IoClose size={22} />
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain flex-1 px-3 py-2 scrollbar-none">
          {playlists.length === 0 ? (
            <p className="text-sm text-lightgray text-center py-8">플레이리스트가 없습니다</p>
          ) : (
            playlists.map((pl) => (
              <Link
                key={pl.id}
                href={`/playlist/${pl.id}`}
                onClick={onClose}
                className="flex items-center gap-3 px-2 py-2.5 rounded-lg hover:bg-white/5 transition-colors"
              >
                <div className="w-12 h-12 rounded overflow-hidden shrink-0 bg-lineblack">
                  {pl.image ? (
                    <Image src={pl.image} alt={pl.name} width={48} height={48} className="w-12 h-12 object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lightgray"><MdMusicNote /></div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-white truncate">{pl.name}</p>
                  <p className="text-xs text-lightgray">{pl.tracksTotal}곡</p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
