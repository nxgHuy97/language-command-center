import type { ReactionType } from "@/types/study";

export function getReactionType(
  isCorrect: boolean,
  responseTimeMs: number
): ReactionType {
  const seconds = responseTimeMs / 1000;

  if (isCorrect && seconds < 5) {
    return "correct_fast";
  }

  if (isCorrect && seconds > 8) {
    return "correct_slow";
  }

  if (!isCorrect && seconds < 5) {
    return "wrong_fast";
  }

  if (!isCorrect && seconds > 8) {
    return "wrong_slow";
  }

  if (isCorrect) {
    return "correct_normal";
  }

  return "wrong_normal";
}

export function getReactionLabel(reactionType: ReactionType) {
  const labels: Record<ReactionType, string> = {
    correct_fast: "Nhớ tốt",
    correct_normal: "Đúng",
    correct_slow: "Đúng nhưng chậm",
    wrong_fast: "Hiểu nhầm",
    wrong_normal: "Sai",
    wrong_slow: "Chưa chắc / chưa biết",
  };

  return labels[reactionType];
}

export function getReactionColor(reactionType: ReactionType) {
  if (reactionType === "correct_fast") {
    return "text-cyan-300";
  }

  if (reactionType === "correct_normal") {
    return "text-emerald-300";
  }

  if (reactionType === "correct_slow") {
    return "text-yellow-300";
  }

  if (reactionType === "wrong_fast") {
    return "text-orange-300";
  }

  if (reactionType === "wrong_normal") {
    return "text-red-300";
  }

  return "text-red-400";
}

export function formatResponseTime(responseTimeMs: number) {
  return `${(responseTimeMs / 1000).toFixed(1)}s`;
}