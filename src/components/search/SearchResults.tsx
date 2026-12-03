"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePlayer } from "@/lib/playerContext";
import { formatDuration } from "@/lib/spotify";
import type { SpotifyTrack } from "@/lib/spotify";
import type { SearchResults as SearchResultsType, SearchTrack } from "@/lib/useSearch";
import { getAlbumImage } from "@/lib/utils";
import { activateOnKey } from "@/lib/a11y";
import AddToPlaylistButton from "@/components/playlist/AddToPlaylistButton";

type Tab = "all" | "tracks" | "artists" | "albums" | "playlists";

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "tracks", label: "트랙" },
  { id: "artists", label: "아티스트" },
  { id: "albums", label: "앨범" },
  { id: "playlists", label: "플레이리스트" },
];

export default function SearchResults({
  results,
  loading,
  error = false,
}: {
  results: SearchResultsType | null;
  loading: boolean;
  error?: boolean;
}) {
  const [tab, setTab] = useState<Tab>("all");
  const { playTrack, loadQueue } = usePlayer();

  if (loading) {
    return (
      <div className="space-y-3 mt-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-2 rounded-lg animate-pulse">
            <div className="w-12 h-12 rounded bg-lineblack flex-shrink-0" />
            <div className="flex-1 space-y-2 min-w-0">
              <div className="h-3 w-32 bg-lineblack rounded" />
              <div className="h-2 w-24 bg-lineblack rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-lg font-semibold mb-2">검색 결과를 불러오지 못했습니다</p>
        <p className="text-sm text-lightgray">로그인 상태를 확인하거나 잠시 후 다시 시도해주세요</p>
      </div>
    );
  }

  if (!results) return null;

  const handleTrackPlay = (track: SearchTrack, allTracks: SearchTrack[]) => {
    const mapped: SpotifyTrack[] = allTracks.map((t) => ({
      id: t.id,
      name: t.name,
      artists: t.artists,
      album: t.album as SpotifyTrack["album"],
      duration_ms: t.duration_ms,
      preview_url: t.preview_url,
      uri: t.uri,
      external_urls: t.external_urls,
    }));
    loadQueue(mapped);
    playTrack(mapped.find((m) => m.id === track.id) ?? mapped[0], mapped);
  };

  const showTracks = tab === "all" || tab === "tracks";
  const showArtists = tab === "all" || tab === "artists";
  const showAlbums = tab === "all" || tab === "albums";
  const showPlaylists = tab === "all" || tab === "playlists";

  return (
    <div>
      {/* 탭 */}
      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-none">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              tab === t.id
                ? "bg-accent text-white"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 트랙 */}
      {showTracks && results.tracks.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-3">트랙</h2>
          <div className="space-y-1">
            {results.tracks.map((track, i) => (
              // 안쪽에 아티스트 링크가 있어 <button> 대신 role="button" 사용 (button 안의 a는 무효 HTML)
              <div
                key={track.id}
                role="button"
                tabIndex={0}
                onClick={() => handleTrackPlay(track, results.tracks)}
                onKeyDown={activateOnKey(() => handleTrackPlay(track, results.tracks))}
                className="w-full flex items-center gap-2 sm:gap-3 p-2 rounded-lg transition-colors group text-left hover:bg-lineblack cursor-pointer"
              >
                <span className="w-5 text-xs text-lightgray text-right group-hover:hidden flex-shrink-0">
                  {i + 1}
                </span>
                <span className="w-5 text-xs text-white text-right hidden group-hover:block flex-shrink-0">
                  &#9654;
                </span>
                {track.album.images?.[0] && (
                  <Image
                    src={getAlbumImage(track.album.images, "small")}
                    alt={track.album.name}
                    width={40}
                    height={40}
                    className="rounded flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{track.name}</p>
                  <p className="text-xs text-lightgray truncate">
                    {track.artists.map((a, j) => (
                      <span key={a.id}>
                        {j > 0 && ", "}
                        <Link
                          href={`/artist/${a.id}`} prefetch={false}
                          onClick={(e) => e.stopPropagation()}
                          className="hover:underline"
                        >
                          {a.name}
                        </Link>
                      </span>
                    ))}
                  </p>
                </div>
                <span className="text-xs text-lightgray flex-shrink-0 hidden sm:block">
                  {formatDuration(track.duration_ms)}
                </span>
                <AddToPlaylistButton uri={track.uri} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 아티스트 */}
      {showArtists && results.artists.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-3">아티스트</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {results.artists.map((artist) => (
              <Link
                key={artist.id}
                href={`/artist/${artist.id}`} prefetch={false}
                className="group p-3 rounded-lg hover:bg-lineblack transition-colors"
              >
                <div className="w-full aspect-square rounded-full overflow-hidden bg-lineblack mb-3">
                  {artist.images?.[0] ? (
                    <Image
                      src={artist.images[0].url}
                      alt={artist.name}
                      width={160}
                      height={160}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lightgray text-3xl">
                      &#9835;
                    </div>
                  )}
                </div>
                <p className="text-sm font-medium truncate">{artist.name}</p>
                <p className="text-xs text-lightgray">아티스트</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 앨범 */}
      {showAlbums && results.albums.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-3">앨범</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {results.albums.map((album) => (
              <Link
                key={album.id}
                href={`/album/${album.id}`} prefetch={false}
                className="group p-3 rounded-lg hover:bg-lineblack transition-colors"
              >
                <div className="w-full aspect-square rounded-md overflow-hidden bg-lineblack mb-3">
                  {album.images?.[0] ? (
                    <Image
                      src={album.images[0].url}
                      alt={album.name}
                      width={160}
                      height={160}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lightgray text-3xl">
                      &#9835;
                    </div>
                  )}
                </div>
                <p className="text-sm font-medium truncate">{album.name}</p>
                <p className="text-xs text-lightgray truncate">
                  {album.artists?.map((a) => a.name).join(", ")}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 플레이리스트 */}
      {showPlaylists && results.playlists.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-3">플레이리스트</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {results.playlists.map((pl) => (
              <Link
                key={pl.id}
                href={`/playlist/${pl.id}`} prefetch={false}
                className="group p-3 rounded-lg hover:bg-lineblack transition-colors"
              >
                <div className="w-full aspect-square rounded-md overflow-hidden bg-lineblack mb-3">
                  {pl.images?.[0] ? (
                    <Image
                      src={pl.images[0].url}
                      alt={pl.name}
                      width={160}
                      height={160}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lightgray text-3xl">
                      &#9835;
                    </div>
                  )}
                </div>
                <p className="text-sm font-medium truncate">{pl.name}</p>
                <p className="text-xs text-lightgray truncate">{pl.owner}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 결과 없음 */}
      {results.tracks.length === 0 &&
        results.artists.length === 0 &&
        results.albums.length === 0 &&
        results.playlists.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-lg font-semibold mb-2">검색 결과가 없습니다</p>
            <p className="text-sm text-lightgray">
              다른 검색어를 입력해보세요
            </p>
          </div>
        )}
    </div>
  );
}
