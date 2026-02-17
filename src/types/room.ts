export interface ListeningRoom {
  code: string;
  hostSpotifyId: string;
  hostName: string;
  participants: { spotifyId: string; name: string }[];
  currentTrack: {
    uri: string;
    name: string;
    artist: string;
    albumImage: string;
    position: number;
    isPlaying: boolean;
    updatedAt: number;
  } | null;
  createdAt: Date;
  expiresAt: Date;
}
