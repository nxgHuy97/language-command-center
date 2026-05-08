export type PassChance = "High" | "Medium" | "Low";

export type ExamReadinessInput = {
  mockAccuracy: number;
  averageMastery?: number;
  averageResponseTimeMs?: number;
  sectionAccuracies?: number[];
};

export type ExamReadinessResult = {
  readiness: number;
  estimatedScore: number;
  passChance: PassChance;
  mockAccuracy: number;
  averageMastery: number;
  speedScore: number;
  balanceScore: number;
};

function clampPercent(value: number) {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getSpeedScore(averageResponseTimeMs?: number) {
  if (!averageResponseTimeMs || averageResponseTimeMs <= 0) {
    return 70;
  }

  const seconds = averageResponseTimeMs / 1000;

  if (seconds <= 2) return 100;
  if (seconds <= 4) return 85;
  if (seconds <= 6) return 70;
  if (seconds <= 8) return 55;
  if (seconds <= 10) return 40;

  return 25;
}

function getBalanceScore(sectionAccuracies?: number[]) {
  const validAccuracies = sectionAccuracies
    ?.filter((accuracy) => typeof accuracy === "number")
    .map(clampPercent);

  if (!validAccuracies || validAccuracies.length === 0) {
    return 70;
  }

  const highest = Math.max(...validAccuracies);
  const lowest = Math.min(...validAccuracies);
  const gap = highest - lowest;

  if (gap <= 10) return 100;
  if (gap <= 20) return 85;
  if (gap <= 35) return 70;
  if (gap <= 50) return 50;

  return 30;
}

function getPassChance(readiness: number): PassChance {
  if (readiness >= 70) return "High";
  if (readiness >= 55) return "Medium";
  return "Low";
}

export function calculateExamReadiness({
  mockAccuracy,
  averageMastery = mockAccuracy,
  averageResponseTimeMs,
  sectionAccuracies,
}: ExamReadinessInput): ExamReadinessResult {
  const normalizedMockAccuracy = clampPercent(mockAccuracy);
  const normalizedAverageMastery = clampPercent(averageMastery);
  const speedScore = getSpeedScore(averageResponseTimeMs);
  const balanceScore = getBalanceScore(sectionAccuracies);

  const readiness = clampPercent(
    normalizedMockAccuracy * 0.5 +
      normalizedAverageMastery * 0.25 +
      speedScore * 0.15 +
      balanceScore * 0.1
  );

  const estimatedScore = Math.round(readiness * 1.8);

  return {
    readiness,
    estimatedScore,
    passChance: getPassChance(readiness),
    mockAccuracy: normalizedMockAccuracy,
    averageMastery: normalizedAverageMastery,
    speedScore,
    balanceScore,
  };
}