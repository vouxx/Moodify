export interface UserPreferences {
  spotifyId: string;
  theme: "dark" | "light";
  crossfadeDuration: number;
  volume: number;
  shuffle: boolean;
  repeat: "off" | "all" | "one";
  moodyProfile?: MoodyProfile;
  blacklist?: Blacklist;
  pinnedPlaylists?: string[];
  djMode?: boolean;
  updatedAt: Date;
}

export interface MoodyProfile {
  nickname?: string;
  favoriteGenres?: string[];
  dislikedGenres?: string[];
  listeningSituations?: string[];
  moodPreference?: string;
  onboardingDone?: boolean;
  updatedAt?: Date;
}

export interface Blacklist {
  artists: { id: string; name: string }[];
  tracks: { id: string; name: string }[];
}
