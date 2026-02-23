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
