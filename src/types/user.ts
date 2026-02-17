export interface UserPreferences {
  spotifyId: string;
  theme: "dark" | "light";
  crossfadeDuration: number;
  volume: number;
  updatedAt: Date;
}
