export interface ArtistDetail {
  id: string;
  name: string;
  images: { url: string; width: number; height: number }[];
  genres: string[];
  followers: number;
  popularity: number;
}

export interface ArtistAlbum {
  id: string;
  name: string;
  images: { url: string; width: number; height: number }[];
  release_date: string;
  total_tracks: number;
  album_type: string;
  album_group?: string;
}

/** 비슷한 아티스트 (외부 공개 API 기반 — Spotify ID가 없어 이름으로 검색해 이동) */
export interface RelatedArtistInfo {
  name: string;
  image: string | null;
}
