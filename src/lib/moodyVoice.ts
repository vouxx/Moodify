// Moody 캐릭터의 데이터 기반 코멘트 생성 유틸리티

/** 마지막 글자가 한국어 음절인지 판별 */
function isKoreanSyllable(char: string): boolean {
  const code = char.charCodeAt(0);
  return code >= 0xAC00 && code <= 0xD7A3;
}

/** 한국어 받침 판별 */
function hasBatchim(char: string): boolean {
  const code = char.charCodeAt(0);
  if (!isKoreanSyllable(char)) return false;
  return (code - 0xAC00) % 28 !== 0;
}

/** 이름 + 호출 접미사 (한국어: 받침→"아"/없으면→"야", 영어: 접미사 없음) */
function callName(name: string): string {
  const last = name[name.length - 1];
  if (!isKoreanSyllable(last)) return name;
  return hasBatchim(last) ? `${name}아` : `${name}야`;
}

/** 홈 페이지 — 메인 인사 */
export function getHomeGreeting(nickname?: string): string {
  if (!nickname) return "안녕! 오늘 어떤 음악이 듣고 싶어?";
  return `안녕 ${callName(nickname)}! 오늘 어떤 음악이 듣고 싶어?`;
}

/** For-You 페이지 — 시간대별 인사 */
export function getForYouGreeting(nickname?: string): { message: string; sub: string } {
  const hour = new Date().getHours();
  const call = nickname ? callName(nickname) + ", " : "";
  const name = nickname || "너";

  if (hour >= 5 && hour < 12) {
    return { message: `${call}일어났어? 오늘의 플레이리스트 가져왔어!`, sub: `${name} 생각하면서 골라봤어` };
  }
  if (hour >= 12 && hour < 17) {
    return { message: `${call}점심 먹었어? 오후에 들을 음악 준비했어`, sub: `${name}한테 어울릴 것 같은 거 모아봤어` };
  }
  if (hour >= 17 && hour < 21) {
    return { message: `${call}오늘 하루 수고했어! 음악 들으면서 쉬어`, sub: `${name} 좋아할 만한 거 골라놨어` };
  }
  return { message: `${call}아직 안 잤어? 같이 음악 듣자`, sub: `${name} 생각하면서 준비해놨어` };
}

/** Stats 페이지 — 탑 장르 기반 코멘트 */
export function getStatsComment(topGenre?: string, timeRange?: string, nickname?: string): { message: string; sub: string } {
  const call = nickname ? callName(nickname) + ", " : "";
  const rangeLabel = timeRange === "short_term" ? "최근"
    : timeRange === "long_term" ? "꽤 오래전부터" : "지난 몇 달간";

  if (topGenre) {
    return {
      message: `${call}${rangeLabel} ${topGenre} 많이 들었네!`,
      sub: "네 음악 취향 한번 살펴볼까?",
    };
  }
  return {
    message: `${call}네 음악 취향 살펴봤어`,
    sub: "어떤 음악을 좋아하는지 같이 보자",
  };
}

/** Report 페이지 헤더 */
export function getReportGreeting(nickname?: string): { message: string; sub: string } {
  const call = nickname ? callName(nickname) + ", " : "";
  return {
    message: `${call}네 음악 취향 리포트 만들어봤어!`,
    sub: "어떤 결과가 나왔는지 같이 보자",
  };
}

/** TasteOverview — 다양성/인기도 기반 코멘트 */
export function getTasteOverviewComment(diversityScore: number, avgPopularity: number): string {
  if (diversityScore > 70 && avgPopularity < 50) {
    return "장르도 다양하고 숨겨진 명곡도 잘 찾네! 진짜 음악 고수다";
  }
  if (diversityScore > 70) {
    return "와, 장르를 정말 다양하게 듣는구나! 열린 귀를 가졌어";
  }
  if (avgPopularity > 70) {
    return "인기곡 위주로 듣는 편이네! 트렌드에 밝구나";
  }
  if (diversityScore < 30) {
    return "확실한 취향이 있네! 좋아하는 장르에 진심이야";
  }
  return "균형 잡힌 음악 취향이네! 골고루 잘 듣는 편이야";
}

/** GenreDiversity — 장르 다양성 코멘트 */
export function getGenreDiversityComment(topGenre: string, diversityScore: number): string {
  if (diversityScore > 70) {
    return `${topGenre}을 제일 좋아하지만 다른 장르도 두루 듣네`;
  }
  return `${topGenre}에 진심이구나! 이 장르는 확실히 네 거야`;
}

/** MoodProfile — 무드 코멘트 */
export function getMoodProfileComment(topMoodLabel?: string): string {
  if (!topMoodLabel) return "네가 어떤 감정의 음악을 좋아하는지 봤어";
  return `${topMoodLabel} 무드를 제일 자주 찾았네`;
}

/** Device — 기기 전환 코멘트 */
export function getDeviceComment(deviceName: string): string {
  if (deviceName.toLowerCase().includes("speaker")) {
    return "스피커로 전환! 볼륨 올려볼까?";
  }
  if (deviceName.toLowerCase().includes("phone") || deviceName.toLowerCase().includes("mobile")) {
    return "폰으로 전환했네! 이어폰 끼고 들어봐";
  }
  if (deviceName.toLowerCase().includes("tv")) {
    return "TV에서 듣는 거 좋지! 빵빵하게 즐겨봐";
  }
  return "기기 전환 완료! 이어서 들어봐";
}

/** FunFacts — 뱃지 진행 코멘트 */
export function getBadgesComment(unlockedCount: number, totalCount: number): string {
  if (unlockedCount === totalCount) {
    return "와, 뱃지 전부 획득했어! 대단해";
  }
  if (unlockedCount > totalCount / 2) {
    return `벌써 ${unlockedCount}개나 모았네! 거의 다 왔어`;
  }
  return "뱃지 모아보는 재미도 있지? 더 들으면 새로운 뱃지가 열려";
}

// ── 무드 플로우 큐 ──

/** 무드 플로우 — 출발/도착 선택 시 */
export function getMoodFlowComment(startLabel: string, endLabel: string): string {
  return `${startLabel}에서 ${endLabel}까지, 내가 흐름을 만들어줄게!`;
}

/** 무드 플로우 — 큐 생성 완료 */
export function getMoodFlowReadyComment(startLabel: string, endLabel: string, trackCount: number): string {
  return `${trackCount}곡으로 ${startLabel} → ${endLabel} 여행 준비 완료!`;
}

// ── 스마트 이어듣기 ──

const SMART_CONTINUE_MESSAGES = [
  "이 흐름 끊기 아쉽지 않아? 더 틀어줄까~",
  "좋은 곡들이었는데, 비슷한 거 더 찾아볼까?",
  "끝났어! 이 분위기로 이어갈까?",
  "여기서 끝내기엔 아깝다! 좀 더 들어볼래?",
];

/** 스마트 이어듣기 — 랜덤 멘트 */
export function getSmartContinueMessage(): string {
  return SMART_CONTINUE_MESSAGES[Math.floor(Math.random() * SMART_CONTINUE_MESSAGES.length)];
}

// ── 주간 리캡 ──

/** 주간 리캡 — 데이터 기반 코멘트 */
export function getWeeklyRecapComment(opts: {
  trackCount: number;
  topMoodLabel?: string;
  newArtistCount: number;
}): string {
  const { trackCount, topMoodLabel, newArtistCount } = opts;
  if (trackCount === 0) return "이번 주는 좀 조용했네. 다음 주엔 같이 더 들어보자!";
  if (trackCount >= 50 && topMoodLabel) return `이번 주 음악 많이 들었네! ${topMoodLabel} 무드가 대세였어`;
  if (topMoodLabel && newArtistCount >= 3) return `${topMoodLabel} 무드에 새 아티스트 ${newArtistCount}명도 발견했어!`;
  if (topMoodLabel) return `이번 주는 ${topMoodLabel} 무드였구나!`;
  if (newArtistCount >= 3) return `새로운 아티스트 ${newArtistCount}명 발견! 탐험가네`;
  return "이번 주도 좋은 음악과 함께했네!";
}
