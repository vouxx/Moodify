export interface AlbumDetail {
  id: string;
  name: string;
  images: { url: string; width: number; height: number }[];
  artists: { id: string; name: string }[];
  release_date: string;
  total_tracks: number;
  totalDurationMs: number;
  label: string;
  copyrights: { text: string; type: string }[];
}
