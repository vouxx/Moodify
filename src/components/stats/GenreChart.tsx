"use client";

interface GenreData {
  genre: string;
  count: number;
}

export default function GenreChart({ data }: { data: GenreData[] }) {
  if (data.length === 0) return null;

  const maxCount = Math.max(...data.map((d) => d.count));

  return (
    <div>
      <h2 className="text-lg font-bold mb-3">장르 분포</h2>
      <div className="space-y-2">
        {data.slice(0, 10).map((item) => {
          const percent = Math.round((item.count / maxCount) * 100);
          return (
            <div key={item.genre} className="flex items-center gap-3">
              <span className="text-xs text-lightgray w-[120px] sm:w-[160px] truncate text-right flex-shrink-0">
                {item.genre}
              </span>
              <div className="flex-1 h-6 bg-[#282828] rounded-full overflow-hidden">
                <div
                  className="h-full bg-green rounded-full transition-all duration-500"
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
