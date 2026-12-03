"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ArtistAlbum } from "@/types/artist";
import { MdMusicNote } from "react-icons/md";

type Filter = "all" | "album" | "single" | "compilation";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "album", label: "앨범" },
  { key: "single", label: "싱글/EP" },
  { key: "compilation", label: "컴필레이션" },
];

function albumTypeLabel(album: ArtistAlbum): string {
  const t = album.album_group ?? album.album_type;
  if (t === "single") return "싱글";
  if (t === "compilation") return "컴필레이션";
  return "앨범";
}

export default function ArtistAlbumGrid({ albums }: { albums: ArtistAlbum[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  if (albums.length === 0) return null;

  // 사용 가능한 필터만 표시
  const typeCounts: Record<Filter, number> = { all: albums.length, album: 0, single: 0, compilation: 0 };
  for (const a of albums) {
    const g = (a.album_group ?? a.album_type) as Filter;
    if (g in typeCounts) typeCounts[g]++;
  }
  const availableFilters = FILTERS.filter((f) => typeCounts[f.key] > 0);

  const filtered = filter === "all"
    ? albums
    : albums.filter((a) => (a.album_group ?? a.album_type) === filter);

  return (
    <div>
      <h2 className="text-lg font-bold mb-3">디스코그래피</h2>

      {/* 필터 탭 - 2종류 이상일 때만 표시 */}
      {availableFilters.length > 2 && (
        <div className="flex gap-2 mb-4 overflow-x-auto scrollbar-none">
          {availableFilters.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                filter === key
                  ? "bg-white text-black"
                  : "bg-white/10 text-lightgray hover:bg-white/20"
              }`}
            >
              {label} {key !== "all" && <span className="ml-0.5 text-[10px] opacity-70">{typeCounts[key]}</span>}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filtered.map((album) => {
          const img = album.images[0]?.url;
          return (
            <Link
              key={album.id}
              href={`/album/${album.id}`} prefetch={false}
              className="group p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            >
              <div className="aspect-square rounded-md overflow-hidden bg-lineblack mb-3">
                {img ? (
                  <Image
                    src={img}
                    alt={album.name}
                    width={200}
                    height={200}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lightgray text-3xl"><MdMusicNote /></div>
                )}
              </div>
              <p className="text-sm font-semibold truncate">{album.name}</p>
              <p className="text-xs text-lightgray mt-1">
                {album.release_date?.slice(0, 4)} · {albumTypeLabel(album)}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
