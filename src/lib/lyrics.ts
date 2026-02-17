export interface LyricLine {
  time: number;
  text: string;
}

export function parseSyncedLyrics(raw: string): LyricLine[] {
  return raw
    .split("\n")
    .map((line) => {
      const match = line.match(/\[(\d+):(\d+)\.(\d+)\]\s*(.*)/);
      if (!match) return null;
      const [, min, sec, cs, text] = match;
      const time = parseInt(min) * 60 + parseInt(sec) + parseInt(cs) / 100;
      return { time, text };
    })
    .filter((l): l is LyricLine => l !== null);
}
