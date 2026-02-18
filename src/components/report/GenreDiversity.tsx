"use client";

import { getGenreDiversityComment } from "@/lib/moodyVoice";

interface GenreData {
  genre: string;
  count: number;
  percentage: number;
}

interface Props {
  genres: GenreData[];
  diversityScore: number;
}

export default function GenreDiversity({ genres, diversityScore }: Props) {
  if (genres.length === 0) return null;

  const maxCount = genres[0]?.count ?? 1;

  return (
    <div className="rounded-xl bg-lineblack p-4">
      <h3 className="text-sm font-semibold mb-1">장르 분포</h3>
      <p className="text-[10px] text-lightgray mb-3">
        {getGenreDiversityComment(genres[0]?.genre ?? "음악", diversityScore)} · 다양성 {diversityScore}/100
      </p>

      <div className="h-1.5 bg-white/10 rounded-full mb-3 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-pink to-accent rounded-full transition-all duration-700"
          style={{ width: `${diversityScore}%` }}
        />
      </div>

      <div className="space-y-1.5">
        {genres.slice(0, 5).map((item) => (
          <div key={item.genre} className="flex items-center gap-2">
            <span className="text-[10px] text-lightgray w-[80px] truncate text-right flex-shrink-0">
              {item.genre}
            </span>
            <div className="flex-1 h-4 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-pink rounded-full transition-all duration-500"
                style={{ width: `${Math.round((item.count / maxCount) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] text-lightgray w-6 flex-shrink-0">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
