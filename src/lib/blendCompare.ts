import type { BlendUserData, BlendResult } from "@/types/blend";

/** Jaccard 유사도 (집합 교집합 / 합집합) */
function jaccard(setA: string[], setB: string[]): number {
  const a = new Set(setA);
  const b = new Set(setB);
  const intersection = [...a].filter((x) => b.has(x));
  const union = new Set([...a, ...b]);
  if (union.size === 0) return 0;
  return intersection.length / union.size;
}

/** 코사인 유사도 (무드 분포 벡터) */
function cosineSimilarity(distA: Record<string, number>, distB: Record<string, number>): number {
  const allKeys = new Set([...Object.keys(distA), ...Object.keys(distB)]);
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (const key of allKeys) {
    const a = distA[key] ?? 0;
    const b = distB[key] ?? 0;
    dotProduct += a * b;
    normA += a * a;
    normB += b * b;
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) return 0;
  return dotProduct / denom;
}

/** 에너지 근접도 (0~1, 값이 가까울수록 높음) */
function energyProximity(energyA: number, energyB: number): number {
  return 1 - Math.abs(energyA - energyB);
}

/** 블렌드 비교 결과 계산 */
export function computeBlendResult(userA: BlendUserData, userB: BlendUserData): BlendResult {
  // 장르 유사도 (40%)
  const genreScore = jaccard(userA.topGenres, userB.topGenres);

  // 무드 코사인 유사도 (30%)
  const moodScore = cosineSimilarity(userA.moodDistribution, userB.moodDistribution);

  // 에너지 근접도 (30%)
  const energyScore = energyProximity(userA.avgEnergy, userB.avgEnergy);

  const compatibility = Math.round(
    (genreScore * 0.4 + moodScore * 0.3 + energyScore * 0.3) * 100
  );

  // 공통/고유 장르
  const setA = new Set(userA.topGenres);
  const setB = new Set(userB.topGenres);
  const commonGenres = [...setA].filter((g) => setB.has(g));
  const uniqueGenresA = [...setA].filter((g) => !setB.has(g));
  const uniqueGenresB = [...setB].filter((g) => !setA.has(g));

  // 공통 아티스트
  const artistSetA = new Set(userA.topArtistIds);
  const commonArtistIds = userB.topArtistIds.filter((id) => artistSetA.has(id));

  return {
    compatibility: Math.max(0, Math.min(100, compatibility)),
    commonGenres,
    uniqueGenresA,
    uniqueGenresB,
    commonArtistIds,
  };
}
