"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePlayer } from "@/lib/playerContext";
import { formatDuration } from "@/lib/spotify";
import type { SpotifyTrack } from "@/lib/spotify";
import type { ArtistDetail, ArtistAlbum, RelatedArtistInfo } from "@/types/artist";
import { readCache, writeCache } from "@/lib/clientCache";
import ArtistHeader from "@/components/artist/ArtistHeader";
import ArtistAlbumGrid from "@/components/artist/ArtistAlbumGrid";
import Image from "next/image";
import { MdMusicNote } from "react-icons/md";
import Link from "next/link";
import { ArtistSkeleton } from "@/components/common/Skeleton";
import LoginRequired from "@/components/common/LoginRequired";
import { activateOnKey } from "@/lib/a11y";
import AddToPlaylistButton from "@/components/playlist/AddToPlaylistButton";

export default function ArtistPage() {
  const { id } = useParams<{ id: string }>();
  const { status } = useSession();
  const { playTrack, currentTrack, isPlaying } = usePlayer();
  const [artist, setArtist] = useState<ArtistDetail | null>(null);
  const [topTracks, setTopTracks] = useState<SpotifyTrack[]>([]);
  const [albums, setAlbums] = useState<ArtistAlbum[]>([]);
  const [related, setRelated] = useState<RelatedArtistInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated" || !id) return;

    // 캐시 즉시 표시 (SWR)
    const cacheKey = `artist:v3:${id}`;
    const cached = readCache<{ artist: ArtistDetail; topTracks: SpotifyTrack[]; albums: ArtistAlbum[]; relatedArtists?: RelatedArtistInfo[] }>(cacheKey);
    if (cached) {
      setArtist(cached.artist);
      setTopTracks(cached.topTracks ?? []);
      setAlbums(cached.albums ?? []);
      setRelated(cached.relatedArtists ?? []);
      setLoading(false);
    }

    // 백그라운드 갱신 (캐시 유무와 무관하게 항상 fetch)
    let cancelled = false;
    if (!cached) setLoading(true);

    fetch(`/api/artists/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data) {
          setArtist(data.artist);
          setTopTracks(data.topTracks ?? []);
          setAlbums(data.albums ?? []);
          setRelated(data.relatedArtists ?? []);
          if ((data.topTracks?.length ?? 0) > 0 || (data.albums?.length ?? 0) > 0) {
            writeCache(cacheKey, data);
          }
        }
      })
      .catch((err) => {
        if (!cancelled) console.error("[ArtistPage] fetch failed:", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [status, id]);

  if (status === "unauthenticated") return <LoginRequired message="아티스트를 보려면 Spotify 로그인이 필요해" />;
  if (loading) return <ArtistSkeleton />;

  if (!artist) {
    return <p className="text-lightgray text-center mt-20">아티스트를 불러올 수 없습니다</p>;
  }

  return (
    <div className="pb-4">
      <ArtistHeader artist={artist} />

      {/* 인기 트랙 */}
      {topTracks.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-4">곡</h2>
          <div className="space-y-0.5">
            {topTracks.slice(0, 10).map((track, idx) => {
              const isCurrent = currentTrack?.id === track.id;
              const albumImg = track.album.images[track.album.images.length - 1]?.url;
              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track, topTracks)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={activateOnKey(() => playTrack(track, topTracks))}
                  className={`grid grid-cols-[24px_40px_1fr_28px] sm:grid-cols-[32px_40px_1fr_60px_28px] items-center gap-2 sm:gap-3 px-3 py-2 rounded-md cursor-pointer hover:bg-white/5 transition-colors ${isCurrent ? "bg-white/10" : ""}`}
                >
                  <span className={`text-sm text-center ${isCurrent ? "text-pink" : "text-lightgray"}`}>
                    {isCurrent && isPlaying ? (
                      <span className="inline-flex items-end gap-[2px] h-3 justify-center">
                        <span className="w-[2px] h-full bg-pink animate-pulse rounded-full" />
                        <span className="w-[2px] h-2/3 bg-pink animate-pulse rounded-full" style={{ animationDelay: "150ms" }} />
                        <span className="w-[2px] h-1/3 bg-pink animate-pulse rounded-full" style={{ animationDelay: "300ms" }} />
                      </span>
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <div className="w-10 h-10 rounded overflow-hidden bg-lineblack">
                    {albumImg ? (
                      <Image src={albumImg} alt={track.album.name} width={40} height={40} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-lightgray text-xs"><MdMusicNote /></div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-sm truncate ${isCurrent ? "text-pink font-semibold" : "text-white"}`}>{track.name}</p>
                    <p className="text-xs text-lightgray truncate">
                      <Link href={`/album/${track.album.id}`} prefetch={false} onClick={(e) => e.stopPropagation()} className="hover:underline">
                        {track.album.name}
                      </Link>
                    </p>
                  </div>
                  <span className="hidden sm:block text-xs text-lightgray text-right tabular-nums">{formatDuration(track.duration_ms)}</span>
                  <AddToPlaylistButton uri={track.uri} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ArtistAlbumGrid albums={albums} />

      {related.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-bold mb-4">비슷한 아티스트</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {related.map((a) => (
              <Link
                key={a.name}
                href={`/search?q=${encodeURIComponent(a.name)}`}
                prefetch={false}
                className="text-center block group"
              >
                <div className="aspect-square rounded-full overflow-hidden bg-lineblack mb-2">
                  {a.image ? (
                    <Image src={a.image} alt="" width={160} height={160} className="w-full h-full object-cover group-hover:opacity-80 transition-opacity" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lightgray text-2xl"><MdMusicNote /></div>
                  )}
                </div>
                <p className="text-xs text-white truncate group-hover:underline">{a.name}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
