"use client";

interface GenreData {
  genre: string;
  count: number;
}

interface Artist {
  id: string;
  name: string;
  popularity: number;
}

interface Props {
  data: GenreData[];
  artists?: Artist[];
}

export default function GenreChart({ data, artists }: Props) {
  // 장르 데이터가 있으면 장르 차트
  if (data.length > 0) {
    const maxCount = Math.max(...data.map((d) => d.count));
    return (
      <div>
        <h2 className="text-lg font-bold mb-3">네가 즐겨 듣는 장르야</h2>
        <div className="space-y-2">
          {data.slice(0, 10).map((item) => {
            const percent = Math.round((item.count / maxCount) * 100);
            return (
              <div key={item.genre} className="flex items-center gap-3">
                <span className="text-xs text-lightgray w-[120px] sm:w-[160px] truncate text-right flex-shrink-0">
                  {item.genre}
                </span>
                <div className="flex-1 h-6 bg-lineblack rounded-full overflow-hidden">
                  <div
                    className="h-full bg-pink rounded-full transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="text-xs text-lightgray w-8 flex-shrink-0">
                  {item.count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
