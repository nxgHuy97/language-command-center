import type {
  ErrorMapItem,
  ErrorSeverity,
  MistakeType,
  StudyResult,
} from "@/types/study";

export function labelErrorType(type: MistakeType) {
  const labels: Record<MistakeType, string> = {
    vocab_meaning_error: "Từ vựng",
    kanji_reading_error: "Đọc kanji",
    grammar_confusion: "Nhầm ngữ pháp",
    particle_error: "Sai trợ từ",
    listening_error: "Nghe / đọc hiểu",
    slow_recall: "Phản xạ chậm",
  };

  return labels[type];
}

function getSeverity(count: number): ErrorSeverity {
  if (count >= 3) {
    return "high";
  }

  if (count >= 2) {
    return "medium";
  }

  return "low";
}

export function buildErrorMap(results: StudyResult[]): ErrorMapItem[] {
  const errorCounts: Partial<Record<MistakeType, number>> = {};

  for (const result of results) {
    if (!result.isCorrect) {
      errorCounts[result.mistakeType] =
        (errorCounts[result.mistakeType] || 0) + 1;
    }

    if (result.responseTimeMs > 8000) {
      errorCounts.slow_recall = (errorCounts.slow_recall || 0) + 1;
    }
  }

  const totalErrors = Object.values(errorCounts).reduce(
    (sum, count) => sum + (count || 0),
    0
  );

  if (totalErrors === 0) {
    return [];
  }

  return Object.entries(errorCounts)
    .map(([mistakeType, count]) => {
      const safeCount = count || 0;

      return {
        mistakeType: mistakeType as MistakeType,
        label: labelErrorType(mistakeType as MistakeType),
        count: safeCount,
        percentage: Math.round((safeCount / totalErrors) * 100),
        severity: getSeverity(safeCount),
      };
    })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
}