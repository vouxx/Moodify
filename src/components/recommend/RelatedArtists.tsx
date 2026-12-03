"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MdClose } from "react-icons/md";
import { useToast } from "@/components/common/Toast";
import Carousel from "@/components/common/Carousel";
import type { RelatedArtist } from "@/types/forYou";

interface Props {
  artists: RelatedArtist[];
}

export default function RelatedArtists({ artists }: Props) {
  const { showToast } = useToast();
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());

  const handleDismiss = async (e: React.MouseEvent, artist: RelatedArtist) => {
    e.preventDefault();
    e.stopPropagation();

    setHiddenIds((prev) => new Set(prev).add(artist.id));

    try {
      const res = await fetch("/api/user/blacklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "artist", id: artist.id, name: artist.name }),
      });
      if (!res.ok) throw new Error(`blacklist ${res.status}`);
      showToast(`${artist.name} 추천에서 제외됨`);
    } catch {
      // 롤백
      setHiddenIds((prev) => {
        const next = new Set(prev);
        next.delete(artist.id);
        return next;
      });
      showToast("처리에 실패했어요");
    }
  };

  const visibleArtists = artists.filter((a) => !hiddenIds.has(a.id));
  if (visibleArtists.length === 0) return null;

  return (
    <div className="mb-6 md:mb-8">
      <h2 className="text-lg font-bold mb-1">이 아티스트도 좋아할 걸?</h2>
      <p className="text-xs text-lightgray mb-3">네 취향과 비슷한 아티스트야</p>

      {/* 아티스트 원형 캐러셀 */}
      <Carousel>
        {visibleArtists.map((artist) => {
          const img = artist.images[0]?.url;
          return (
            <div key={artist.id} className="flex-shrink-0 w-[120px] relative group">
              {/* X 버튼 */}
              <button
                onClick={(e) => handleDismiss(e, artist)}
                className="absolute -top-1 -right-1 z-10 w-6 h-6 rounded-full bg-surface/90 border border-border flex items-center justify-center text-lightgray hover:text-white hover:bg-red-500/80 hover:border-red-500/80 transition-all opacity-0 group-hover:opacity-100"
                title="추천에서 제외"
              >
                <MdClose size={14} />
              </button>

              <Link href={`/artist/${artist.id}`} prefetch={false} className="text-center block">
                <div className="w-[120px] h-[120px] rounded-full overflow-hidden bg-lineblack mb-2 relative">
                  {img ? (
                    <Image
                      src={img}
                      alt={artist.name}
                      width={120}
                      height={120}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lightgray text-2xl">
                      &#9835;
                    </div>
                  )}
                  <div className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/20 transition-colors" />
                </div>
                <p className="text-xs text-white truncate">{artist.name}</p>
                {artist.genres[0] && (
                  <p className="text-xs text-lightgray truncate">{artist.genres[0]}</p>
                )}
              </Link>
            </div>
          );
        })}
      </Carousel>
    </div>
  );
}
