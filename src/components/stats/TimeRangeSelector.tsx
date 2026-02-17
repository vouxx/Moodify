"use client";

type TimeRange = "short_term" | "medium_term" | "long_term";

const RANGES: { id: TimeRange; label: string }[] = [
  { id: "short_term", label: "4주" },
  { id: "medium_term", label: "6개월" },
  { id: "long_term", label: "전체" },
];

export default function TimeRangeSelector({
  selected,
  onSelect,
}: {
  selected: TimeRange;
  onSelect: (range: TimeRange) => void;
}) {
  return (
    <div className="flex gap-2">
      {RANGES.map((r) => (
        <button
          key={r.id}
          onClick={() => onSelect(r.id)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            selected === r.id
              ? "bg-white text-black"
              : "bg-[#282828] text-white hover:bg-[#3a3a3a]"
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}
