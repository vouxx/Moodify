export interface PlaylistDetail {
  id: string;
  name: string;
  description: string | null;
  images: { url: string; width: number | null; height: number | null }[];
  owner: {
    id: string;
    display_name: string | null;
  };
  tracksTotal: number;
  totalDurationMs: number;
  followers: number;
}
