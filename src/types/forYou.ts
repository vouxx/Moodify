import type { SpotifyTrack } from "@/lib/spotify";

export interface ForYouSection {
  type: "genre" | "artist";
  name: string;
  label: string;
  query: string;
}

export interface ForYouSectionWithTracks {
  section: ForYouSection;
  tracks: SpotifyTrack[];
}

export interface ForYouData {
  recentlyPlayed: (SpotifyTrack & { played_at?: string })[];
  genreSections: ForYouSectionWithTracks[];
  recommendations: SpotifyTrack[];
  recommendationGenres: string[];
}
