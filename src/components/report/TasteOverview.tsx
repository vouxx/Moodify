"use client";

import { getTasteOverviewComment } from "@/lib/moodyVoice";

interface Props {
  tasteDescription: string;
  genreDiversityScore: number;
  avgPopularity: number;
}

export default function TasteOverview({
  tasteDescription,
  genreDiversityScore,
  avgPopularity,
}: Props) {
  return (
    <div className="mb-6 md:mb-8">
      <div className="p-5 rounded-2xl bg-lineblack border border-border text-center">
        <p className="text-xl sm:text-2xl font-bold">{tasteDescription}</p>
        <p className="text-sm text-lightgray mt-2">{getTasteOverviewComment(genreDiversityScore, avgPopularity)}</p>
      </div>
    </div>
  );
}
