"use client";

import Image from "next/image";
import Link from "next/link";

interface Artist {
  id: string;
  name: string;
  images: { url: string }[];
  genres: string[];
  popularity: number;
}

export default function TopArtistsList({ artists }: { artists: Artist[] }) {
  if (artists.length === 0) return null;

  return (
    <div>
      <h2 className="text-lg font-bold mb-3">네가 가장 많이 들은 아티스트야</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {artists.slice(0, 10).map((artist, i) => (
          <Link
            key={artist.id}
            href={`/artist/${artist.id}`} prefetch={false}
            className="group p-3 rounded-lg hover:bg-lineblack transition-colors text-center"
          >
            <div className="relative w-full aspect-square rounded-full overflow-hidden bg-lineblack mb-3 mx-auto max-w-[140px]">
              {artist.images?.[0] ? (
                <Image
                  src={artist.images[0].url}
                  alt={artist.name}
                  width={140}
                  height={140}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-lightgray text-3xl">
                  &#9835;
                </div>
              )}
              <div className="absolute top-1 left-1 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center text-xs font-bold">
                {i + 1}
              </div>
            </div>
            <p className="text-sm font-medium truncate">{artist.name}</p>
            <p className="text-xs text-lightgray truncate">
              {artist.genres.slice(0, 2).join(", ")}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
