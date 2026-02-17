"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";
import Image from "next/image";

interface Section {
  type: "genre" | "artist";
  name: string;
  label: string;
  query: string;
}

interface SectionWithTracks {
  section: Section;
  tracks: SpotifyTrack[];
}

export default function GenreRecommendations() {
  const { data: session } = useSession();
  const { playTrack, loadQueue } = usePlayer();
  const [sections, setSections] = useState<SectionWithTracks[]>([]);

  useEffect(() => {
    if (!session?.accessToken) return;

    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch("/api/top-genres", { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        const sectionList: Section[] = data.sections ?? [];
        if (!sectionList.length) return;

        const results = await Promise.all(
          sectionList.map(async (section) => {
            try {
              const r = await fetch(
                `/api/genre-recommendations?query=${encodeURIComponent(section.query)}`,
                { signal: controller.signal }
              );
              if (!r.ok) return null;
              const { tracks } = await r.json();
              if (!tracks?.length) return null;
              return { section, tracks } as SectionWithTracks;
            } catch {
              return null;
            }
          })
        );

        setSections(results.filter(Boolean) as SectionWithTracks[]);
      } catch {}
    })();

    return () => controller.abort();
  }, [session?.accessToken]);

  if (sections.length === 0) return null;

  const handlePlay = (track: SpotifyTrack, tracks: SpotifyTrack[]) => {
    loadQueue(tracks);
    playTrack(track, tracks);
  };

  const getSectionTitle = (section: Section) => {
    if (section.type === "artist") {
      return `${section.label} 팬이라면`;
    }
    return `${section.label} 좋아하시네요`;
  };

  return (
    <div className="space-y-6 mb-6 md:mb-8">
      {sections.map(({ section, tracks }) => (
        <div key={section.name}>
          <h2 className="text-lg font-bold mb-3">{getSectionTitle(section)}</h2>
          <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2">
            {tracks.map((track) => {
              const img = track.album.images[0]?.url;
              return (
                <button
                  key={track.id}
                  onClick={() => handlePlay(track, tracks)}
                  className="flex-shrink-0 w-[120px] group text-left"
                >
                  <div className="w-[120px] h-[120px] rounded-md overflow-hidden bg-[#282828] mb-2 relative">
                    {img ? (
                      <Image
                        src={img}
                        alt={track.album.name}
                        width={120}
                        height={120}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-lightgray">
                        &#9835;
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                      <span className="text-white text-2xl opacity-0 group-hover:opacity-100 transition-opacity">
                        &#9654;
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-white truncate">{track.name}</p>
                  <p className="text-[10px] text-lightgray truncate">
                    {track.artists.map((a) => a.name).join(", ")}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
