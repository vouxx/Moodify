import type { SpotifyTrack } from "./spotify";

/** 최근 트랙에서 DJ 컨텍스트 추출 (장르 추정 + 아티스트 시드)
 *  playlistArtistIds가 있으면 플레이리스트 아티스트도 seed에 포함 (다양성 향상)
 */
export function extractDjContext(
  recentTracks: SpotifyTrack[],
  playlistArtistIds?: string[],
) {
  const artistIds = new Set<string>();
  const trackIds = new Set<string>();

  for (const track of recentTracks.slice(-5)) {
    trackIds.add(track.id);
    for (const artist of track.artists) {
      artistIds.add(artist.id);
    }
  }

  // 플레이리스트 아티스트 seed 추가 (큐에 없는 아티스트 다양성 확보)
  if (playlistArtistIds?.length) {
    for (const id of playlistArtistIds.slice(0, 2)) {
      artistIds.add(id);
    }
  }

  return {
    seedTrackIds: [...trackIds].slice(0, 2),
    seedArtistIds: [...artistIds].slice(0, 3),
  };
}

/** MOODY DJ 코멘트 (랜덤) */
const DJ_COMMENTS = [
  "이 분위기 좋지? 더 틀어줄게~",
  "방금 들은 거 좋았어? 비슷한 거 찾았어!",
  "끊기면 안 되지! MOODY DJ가 채워줄게",
  "이 흐름 놓치면 안 돼! 계속 가자",
  "다음 곡도 괜찮을 거야, 믿어봐!",
  "MOODY DJ 믹스 시작~ 맡겨봐",
  "이 분위기 이어갈 곡 준비했어!",
  "끝나면 아쉽잖아, 더 준비해놨어",
];

export function getDjComment(): string {
  return DJ_COMMENTS[Math.floor(Math.random() * DJ_COMMENTS.length)];
}
