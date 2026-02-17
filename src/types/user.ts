export interface UserPreferences {
  spotifyId: string;
  theme: "dark" | "light";
  crossfadeDuration: number;
  volume: number;
  shuffle: boolean;
  repeat: "off" | "all" | "one";
  updatedAt: Date;
}
