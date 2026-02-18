export interface MoodHistoryEntry {
  _id?: string;
  spotifyId: string;
  mood: string;
  feeling: string;
  situation?: string;
  genres?: string[];
  mode: "auto" | "manual" | "quiz" | "chat";
  trackCount: number;
  weather?: string;
  timestamp: Date;
}

export interface MoodHistorySummary {
  recentEntries: MoodHistoryEntry[];
  moodDistribution: { mood: string; count: number }[];
  weekAgoEntry?: MoodHistoryEntry;
}
