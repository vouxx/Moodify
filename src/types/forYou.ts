import type { SpotifyTrack } from "@/lib/spotify";
import type { ListeningPatternData } from "@/lib/listeningPatterns";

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

export interface RelatedArtist {
  id: string;
  name: string;
  images: { url: string; width: number; height: number }[];
  genres: string[];
  topTracks?: SpotifyTrack[];
}

export interface NewRelease {
  albumId: string;
  albumName: string;
  albumImage?: string;
  releaseDate: string;
  artistName: string;
  artistId: string;
  tracks: SpotifyTrack[];
}

export interface ForYouData {
  recentlyPlayed: (SpotifyTrack & { played_at?: string })[];
  genreSections: ForYouSectionWithTracks[];
  recommendations: SpotifyTrack[];
  recommendationGenres: string[];
  relatedArtists: RelatedArtist[];
  hiddenGems: SpotifyTrack[];
  listeningPatterns?: ListeningPatternData | null;
  rediscover: SpotifyTrack[];
  similarTracks: { basedOn: SpotifyTrack; tracks: SpotifyTrack[] } | null;
  newReleases: NewRelease[];
  seasonalTracks: { season: string; label: string; tracks: SpotifyTrack[] } | null;
}
