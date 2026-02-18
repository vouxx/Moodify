import type { SpotifyTrack } from "@/lib/spotify";
import type { ListeningPatternData } from "@/lib/listeningPatterns";

export interface Badge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export interface TasteReport {
  topGenres: { genre: string; count: number; percentage: number }[];
  genreDiversityScore: number;
  genreCount: number;

  topArtists: { id: string; name: string; image?: string; genres: string[] }[];
  artistCount: number;

  topTracks: SpotifyTrack[];
  avgPopularity: number;
  mainstreamScore: number;

  moodDistribution?: { mood: string; label: string; count: number }[];
  topMood?: { mood: string; label: string };

  listeningPatterns?: ListeningPatternData | null;

  tasteDescription: string;
  badges: Badge[];
}
