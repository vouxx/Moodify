export interface TimePeriod {
  key: "dawn" | "morning" | "afternoon" | "evening" | "night";
  label: string;
  hourRange: string;
  trackCount: number;
  topGenres: string[];
}

export interface ListeningPatternData {
  periods: TimePeriod[];
  peakPeriod: TimePeriod;
  insight: string;
}

interface TrackWithTime {
  played_at?: string;
  artists?: { id: string; name: string }[];
}

const PERIOD_CONFIG: {
  key: TimePeriod["key"];
  label: string;
  hourRange: string;
  hours: [number, number]; // [start, end) inclusive start
}[] = [
  { key: "dawn", label: "새벽", hourRange: "0-5시", hours: [0, 6] },
  { key: "morning", label: "아침", hourRange: "6-11시", hours: [6, 12] },
  { key: "afternoon", label: "오후", hourRange: "12-16시", hours: [12, 17] },
  { key: "evening", label: "저녁", hourRange: "17-20시", hours: [17, 21] },
  { key: "night", label: "밤", hourRange: "21-23시", hours: [21, 24] },
];

function getTimeKey(hour: number): TimePeriod["key"] {
  for (const cfg of PERIOD_CONFIG) {
    if (hour >= cfg.hours[0] && hour < cfg.hours[1]) return cfg.key;
  }
  return "night";
}

export function analyzeListeningPatterns(
  tracks: TrackWithTime[],
  artistGenreMap?: Map<string, string[]>
): ListeningPatternData | null {
  const tracksWithTime = tracks.filter((t) => t.played_at);
  if (tracksWithTime.length < 5) return null;

  // 시간대별 트랙 및 장르 집계
  const periodTracks = new Map<TimePeriod["key"], TrackWithTime[]>();
  const periodGenres = new Map<TimePeriod["key"], Map<string, number>>();

  for (const cfg of PERIOD_CONFIG) {
    periodTracks.set(cfg.key, []);
    periodGenres.set(cfg.key, new Map());
  }

  for (const track of tracksWithTime) {
    const date = new Date(track.played_at!);
    const hour = date.getHours();
    const key = getTimeKey(hour);

    periodTracks.get(key)!.push(track);

    // 아티스트 장르 매핑
    if (artistGenreMap && track.artists) {
      for (const artist of track.artists) {
        const genres = artistGenreMap.get(artist.id);
        if (genres) {
          const genreMap = periodGenres.get(key)!;
          for (const genre of genres) {
            genreMap.set(genre, (genreMap.get(genre) ?? 0) + 1);
          }
        }
      }
    }
  }

  // 시간대 데이터 구성
  const periods: TimePeriod[] = PERIOD_CONFIG.map((cfg) => {
    const genreMap = periodGenres.get(cfg.key)!;
    const topGenres = [...genreMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([g]) => formatGenre(g));

    return {
      key: cfg.key,
      label: cfg.label,
      hourRange: cfg.hourRange,
      trackCount: periodTracks.get(cfg.key)!.length,
      topGenres,
    };
  });

  // 피크 시간대
  const peakPeriod = periods.reduce((max, p) =>
    p.trackCount > max.trackCount ? p : max
  );

  // 인사이트 생성
  const activePeriods = periods.filter((p) => p.trackCount > 0 && p.topGenres.length > 0);
  let insight = "";
  if (activePeriods.length >= 2) {
    const top2 = activePeriods
      .sort((a, b) => b.trackCount - a.trackCount)
      .slice(0, 2);
    insight = `${top2[0].label}엔 주로 ${top2[0].topGenres[0]}, ${top2[1].label}엔 ${top2[1].topGenres[0]}을 즐겨 들어요`;
  } else if (activePeriods.length === 1) {
    insight = `${activePeriods[0].label}에 주로 음악을 들어요`;
  } else {
    insight = "최근 재생 기록을 분석 중이에요";
  }

  return { periods, peakPeriod, insight };
}

function formatGenre(genre: string): string {
  return genre
    .split(/[\s-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
