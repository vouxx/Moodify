"use client";

import Image from "next/image";
import type { PlaylistDetail } from "@/types/playlist";
import { MdMusicNote } from "react-icons/md";
import { formatTotalDuration, stripHtml } from "@/lib/spotify";

interface Props {
  playlist: PlaylistDetail;
}

export default function PlaylistHeader({ playlist }: Props) {
  const coverUrl = playlist.images[0]?.url;

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6 mb-6">
      {/* 커버 이미지 */}
      <div className="w-[192px] h-[192px] sm:w-[232px] sm:h-[232px] shrink-0 shadow-2xl rounded overflow-hidden bg-lineblack">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={playlist.name}
            width={232}
            height={232}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-lightgray text-4xl">
            <MdMusicNote />
          </div>
        )}
      </div>

      {/* 정보 */}
      <div className="flex flex-col justify-end text-center sm:text-left min-w-0 flex-1">
        <span className="text-xs font-bold uppercase text-lightgray">
          플레이리스트
        </span>
        <h1 className="text-3xl sm:text-5xl lg:text-7xl font-black mt-1 mb-2 leading-tight">
          {playlist.name}
        </h1>
        {playlist.description && (
          <p className="text-sm text-lightgray mb-2">
            {stripHtml(playlist.description)}
          </p>
        )}
        <div className="flex items-center justify-center sm:justify-start text-sm text-lightgray gap-1 flex-wrap">
          <span className="text-white font-semibold">
            {playlist.owner.display_name}
          </span>
          <span>·</span>
          <span>{playlist.tracksTotal}곡</span>
          <span>·</span>
          <span>{formatTotalDuration(playlist.totalDurationMs)}</span>
        </div>
      </div>
    </div>
  );
}
