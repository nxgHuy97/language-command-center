import type { StudyResult } from "@/types/study";

export type SrsLastResult =
  | "correct_fast"
  | "correct_slow"
  | "wrong_fast"
  | "wrong_slow";

export type CurrentMasteryState = {
  masteryScore: number;
  reviewIntervalDays: number;
  easeFactor: number;
};

export type SrsUpdate = {
  masteryScore: number;
  reviewIntervalDays: number;
  easeFactor: number;
  nextReviewAt: string;
  lastResult: SrsLastResult;
};

export function calculateMasteryChange(result: StudyResult) {
  const isSlow = result.responseTimeMs > 8000;

  if (result.isCorrect && !isSlow) {
    return 10;
  }

  if (result.isCorrect && isSlow) {
    return 4;
  }

  if (!result.isCorrect && isSlow) {
    return -8;
  }

  return -12;
}

export function getSrsLastResult(result: StudyResult): SrsLastResult {
  const isSlow = result.responseTimeMs > 8000;

  if (result.isCorrect && !isSlow) {
    return "correct_fast";
  }

  if (result.isCorrect && isSlow) {
    return "correct_slow";
  }

  if (!result.isCorrect && isSlow) {
    return "wrong_slow";
  }

  return "wrong_fast";
}

export function calculateSrsUpdate(
  result: StudyResult,
  currentMastery: CurrentMasteryState
): SrsUpdate {
  const masteryChange = calculateMasteryChange(result);
  const lastResult = getSrsLastResult(result);

  const masteryScore = clampNumber(
    currentMastery.masteryScore + masteryChange,
    0,
    100
  );

  let reviewIntervalDays = currentMastery.reviewIntervalDays;
  let easeFactor = currentMastery.easeFactor;

  if (lastResult === "wrong_fast") {
    reviewIntervalDays = 1;
    easeFactor = clampNumber(easeFactor - 0.25, 1.3, 2.8);
  }

  if (lastResult === "wrong_slow") {
    reviewIntervalDays = 1;
    easeFactor = clampNumber(easeFactor - 0.15, 1.3, 2.8);
  }

  if (lastResult === "correct_slow") {
    reviewIntervalDays = 2;
    easeFactor = clampNumber(easeFactor - 0.05, 1.3, 2.8);
  }

  if (lastResult === "correct_fast") {
    const nextInterval = Math.round(
      currentMastery.reviewIntervalDays * easeFactor
    );

    reviewIntervalDays = clampNumber(nextInterval, 2, 30);
    easeFactor = clampNumber(easeFactor + 0.05, 1.3, 2.8);
  }

  const nextReviewAt = addDays(new Date(), reviewIntervalDays).toISOString();

  return {
    masteryScore,
    reviewIntervalDays,
    easeFactor,
    nextReviewAt,
    lastResult,
  };
}

function clampNumber(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}