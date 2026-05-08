import type {
  MistakeType,
  SessionStats,
  StudyItemType,
  StudyResult,
  TomorrowPlan,
} from "@/types/study";

export function labelStudyType(type: StudyItemType) {
  const labels: Record<StudyItemType, string> = {
    vocabulary: "Từ vựng",
    kanji: "Kanji",
    grammar: "Ngữ pháp",
    particle: "Trợ từ",
    listening: "Nghe / Đọc hiểu nhanh",
  };

  return labels[type];
}

export function labelMistakeType(type: MistakeType) {
  const labels: Record<MistakeType, string> = {
    vocab_meaning_error: "Sai nghĩa từ vựng",
    kanji_reading_error: "Đọc kanji chậm/sai",
    grammar_confusion: "Nhầm ngữ pháp",
    particle_error: "Sai trợ từ",
    listening_error: "Nghe/đọc hiểu chưa chắc",
    slow_recall: "Phản xạ chậm",
  };

  return labels[type];
}

export function analyzeSession(results: StudyResult[]): SessionStats {
  const total = results.length;
  const correct = results.filter((result) => result.isCorrect).length;
  const wrong = total - correct;

  const accuracy = total ? Math.round((correct / total) * 100) : 0;

  const averageResponseTimeMs = total
    ? Math.round(
        results.reduce((sum, result) => sum + result.responseTimeMs, 0) / total
      )
    : 0;

  const byType: Record<string, { total: number; correct: number }> = {};
  const mistakeCount: Partial<Record<MistakeType, number>> = {};

  for (const result of results) {
    if (!byType[result.type]) {
      byType[result.type] = {
        total: 0,
        correct: 0,
      };
    }

    byType[result.type].total += 1;

    if (result.isCorrect) {
      byType[result.type].correct += 1;
    }

    if (!result.isCorrect || result.responseTimeMs > 8000) {
      mistakeCount[result.mistakeType] =
        (mistakeCount[result.mistakeType] || 0) + 1;
    }

    if (result.responseTimeMs > 8000) {
      mistakeCount.slow_recall = (mistakeCount.slow_recall || 0) + 1;
    }
  }

  const areaScores = Object.entries(byType).map(([type, value]) => {
    return {
      type,
      accuracy: value.total ? value.correct / value.total : 0,
    };
  });

  const strongestAreaRaw =
    [...areaScores].sort((a, b) => b.accuracy - a.accuracy)[0]?.type || "none";

  const weakestAreaRaw =
    [...areaScores].sort((a, b) => a.accuracy - b.accuracy)[0]?.type || "none";

  const strongestArea =
    strongestAreaRaw === "none"
      ? "Chưa có dữ liệu"
      : labelStudyType(strongestAreaRaw as StudyItemType);

  const weakestArea =
    weakestAreaRaw === "none"
      ? "Chưa có dữ liệu"
      : labelStudyType(weakestAreaRaw as StudyItemType);

  const weakMistakes = Object.entries(mistakeCount)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .map(([mistake]) => labelMistakeType(mistake as MistakeType));

  const slowItems = results.filter((result) => result.responseTimeMs > 8000);
  const failedItems = results.filter((result) => !result.isCorrect);

  return {
    total,
    correct,
    wrong,
    accuracy,
    averageResponseTimeMs,
    strongestArea,
    weakestArea,
    weakMistakes,
    slowItems,
    failedItems,
  };
}

function countMistake(results: StudyResult[], mistakeType: MistakeType) {
  return results.filter(
    (result) =>
      result.mistakeType === mistakeType &&
      (!result.isCorrect || result.responseTimeMs > 8000)
  ).length;
}

function hasTag(results: StudyResult[], tag: string) {
  return results.some(
    (result) =>
      result.tags.includes(tag) &&
      (!result.isCorrect || result.responseTimeMs > 8000)
  );
}

function hasAnyTag(results: StudyResult[], tags: string[]) {
  return tags.some((tag) => hasTag(results, tag));
}

export function generateTomorrowPlan(
  results: StudyResult[],
  stats: SessionStats
): TomorrowPlan {
  const failedCount = stats.failedItems.length;
  const slowCount = stats.slowItems.length;

  const grammarMistakes = countMistake(results, "grammar_confusion");
  const particleMistakes = countMistake(results, "particle_error");
  const kanjiMistakes = countMistake(results, "kanji_reading_error");
  const vocabMistakes = countMistake(results, "vocab_meaning_error");
  const listeningMistakes = countMistake(results, "listening_error");

  const review: string[] = [];
  const repair: string[] = [];
  const newItems: string[] = [];

  let summary = "";
  let warning: string | undefined;

  if (stats.accuracy < 60) {
    summary =
      "Hôm nay độ chính xác còn thấp. Ngày mai nên giảm bài mới và ưu tiên sửa lỗi cũ.";
    warning =
      "Không nên học lan man thêm nhiều bài mới. Ưu tiên làm lại câu sai và nhóm lỗi yếu nhất.";
  } else if (stats.accuracy <= 80) {
    summary =
      "Hôm nay mức độ ổn vừa phải. Ngày mai nên ôn lỗi sai, sửa điểm yếu chính và thêm ít bài mới.";
  } else if (stats.averageResponseTimeMs < 7000) {
    summary =
      "Hôm nay kết quả tốt và phản xạ khá nhanh. Ngày mai có thể tăng nhẹ bài mới hoặc thêm mini mock test.";
  } else {
    summary =
      "Hôm nay độ chính xác tốt nhưng phản xạ chưa đủ nhanh. Ngày mai nên luyện tốc độ.";
  }

  if (failedCount > 0) {
    review.push(`Làm lại ${failedCount} câu bạn trả lời sai hôm nay.`);
  } else {
    review.push("Ôn nhẹ 5 câu đã làm đúng để giữ nhịp.");
  }

  if (slowCount > 0) {
    review.push(`Ôn ${slowCount} câu bạn trả lời chậm hơn 8 giây.`);
  }

  // Grammar repair by tags
  if (hasAnyTag(results, ["sou_vs_you", "hearsay", "visual_evidence"])) {
    repair.push(
      "10 câu Grammar Duel: 〜そう / 〜よう / 〜らしい để phân biệt dấu hiệu trực tiếp và nguồn tin."
    );
  }

  if (hasAnyTag(results, ["tame_ni", "you_ni", "purpose"])) {
    repair.push(
      "8 câu Grammar Repair: 〜ために / 〜ように để phân biệt mục đích chủ động và mục tiêu/trạng thái."
    );
  }

  if (hasAnyTag(results, ["you_ni_suru", "dictionary_form", "habit"])) {
    repair.push(
      "8 câu Grammar Repair: 〜ようにしています, chú ý dùng thể từ điển trước ように."
    );
  }

  if (hasAnyTag(results, ["te_aru", "te_oku", "state_result", "preparation"])) {
    repair.push(
      "8 câu Grammar Duel: 〜てある / 〜ておく để phân biệt trạng thái đã làm sẵn và hành động chuẩn bị trước."
    );
  }

  // Particle repair by tags
  if (hasAnyTag(results, ["ni_vs_de", "action_place", "destination"])) {
    repair.push(
      "10 câu Particle Duel: に / で để phân biệt nơi hành động xảy ra và điểm đến/nơi tồn tại."
    );
  }

  if (hasAnyTag(results, ["wo_vs_de", "movement_path"])) {
    repair.push(
      "8 câu Particle Duel: を / で để phân biệt đường đi qua/tân ngữ và nơi hành động xảy ra."
    );
  }

  if (hasAnyTag(results, ["e_vs_ni"])) {
    repair.push(
      "8 câu Particle Duel: へ / に để phân biệt hướng đi và điểm đến cụ thể."
    );
  }

  // General fallback repair
  if (grammarMistakes > 0 && !repair.some((item) => item.includes("Grammar"))) {
    repair.push("10 câu Grammar Duel theo nhóm ngữ pháp bạn sai nhiều nhất.");
  }

  if (particleMistakes > 0 && !repair.some((item) => item.includes("Particle"))) {
    repair.push("8 câu Particle Battle: に / で / を / へ.");
  }

  if (kanjiMistakes > 0) {
    repair.push("10 câu Kanji Quick Recall để tăng tốc độ đọc kanji.");
  }

  if (vocabMistakes > 0) {
    repair.push("10 câu ôn nghĩa từ vựng N4 đã sai hoặc trả lời chậm.");
  }

  if (listeningMistakes > 0) {
    repair.push("5 câu Listening/Text ngắn về thời gian, địa điểm, hành động.");
  }

  if (stats.averageResponseTimeMs > 8000) {
    repair.push("Speed Review: 10 câu giới hạn 5 giây/câu.");
  }

  if (repair.length === 0) {
    repair.push("Mixed N4 Drill: 10 câu tổng hợp để duy trì phản xạ.");
  }

  if (stats.accuracy < 60) {
    newItems.push("Chỉ thêm 3–5 từ mới. Không thêm grammar mới hôm nay.");
  } else if (stats.accuracy <= 80) {
    newItems.push("Thêm 8 từ vựng N4 mới.");
    newItems.push("Thêm 1 mẫu ngữ pháp N4 nhẹ.");
  } else if (stats.averageResponseTimeMs < 7000) {
    newItems.push("Thêm 15 từ vựng N4 mới.");
    newItems.push("Thêm 1 mini mock test 10 câu.");
  } else {
    newItems.push("Thêm 8 từ mới, nhưng ưu tiên luyện phản xạ trước.");
  }

  return {
    summary,
    review,
    repair,
    newItems,
    warning,
  };
}