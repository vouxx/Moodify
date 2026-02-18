export interface BlendUserData {
  spotifyId: string;
  name: string;
  topGenres: string[];
  topArtistIds: string[];
  avgEnergy: number;
  avgValence: number;
  moodDistribution: Record<string, number>;
}

export interface BlendResult {
  compatibility: number; // 0~100
  commonGenres: string[];
  uniqueGenresA: string[];
  uniqueGenresB: string[];
  commonArtistIds: string[];
}

export interface Blend {
  code: string;
  userA: BlendUserData;
  userB?: BlendUserData;
  result?: BlendResult;
  createdAt: Date;
  expiresAt: Date;
}
