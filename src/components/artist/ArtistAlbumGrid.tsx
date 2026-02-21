"use client";

import Link from "next/link";
import Image from "next/image";
import type { ArtistAlbum } from "@/types/artist";
import { MdMusicNote } from "react-icons/md";

export default function ArtistAlbumGrid({ albums }: { albums: ArtistAlbum[] }) {
  if (albums.length === 0) return null;

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">디스코그래피</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {albums.map((album) => {
          const img = album.images[0]?.url;
          return (
            <Link
              key={album.id}
              href={`/album/${album.id}`}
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
                {album.release_date?.slice(0, 4)} · {album.album_type === "single" ? "싱글" : "앨범"}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
