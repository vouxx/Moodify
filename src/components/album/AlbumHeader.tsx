"use client";

import Image from "next/image";
import Link from "next/link";
import type { AlbumDetail } from "@/types/album";
import { MdMusicNote } from "react-icons/md";
import { formatTotalDuration } from "@/lib/spotify";

export default function AlbumHeader({ album }: { album: AlbumDetail }) {
  const img = album.images[0]?.url;

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6 mb-6">
      <div className="w-48 h-48 sm:w-[232px] sm:h-[232px] rounded-lg overflow-hidden bg-lineblack shrink-0 shadow-xl">
        {img ? (
          <Image src={img} alt={album.name} width={232} height={232} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-lightgray text-5xl"><MdMusicNote /></div>
        )}
      </div>
      <div className="text-center sm:text-left">
        <span className="text-xs font-semibold uppercase text-lightgray">앨범</span>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mt-1 mb-2">{album.name}</h1>
        <div className="flex flex-wrap items-center gap-1 text-sm text-lightgray justify-center sm:justify-start">
          {album.artists.map((a, i) => (
            <span key={a.id}>
              {i > 0 && ", "}
              <Link href={`/artist/${a.id}`} prefetch={false} className="text-white hover:underline">
                {a.name}
              </Link>
            </span>
          ))}
          <span className="mx-1">·</span>
          <span>{album.release_date?.slice(0, 4)}</span>
          <span className="mx-1">·</span>
          <span>{album.total_tracks}곡, {formatTotalDuration(album.totalDurationMs)}</span>
        </div>
      </div>
    </div>
  );
}
