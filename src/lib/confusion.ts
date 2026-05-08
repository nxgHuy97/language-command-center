import type {
  ConfusionItem,
  ConfusionSelectionPattern,
  StudyItem,
  StudyResult,
} from "@/types/study";

export type SessionKind = "diagnostic" | "grammarDuel" | "particleDuel";

export function detectSessionKind(
  results: StudyResult[],
  allItems: StudyItem[]
): SessionKind {
  const sessionItems = results
    .map((result) => allItems.find((item) => item.id === result.itemId))
    .filter((item): item is StudyItem => Boolean(item));

  if (sessionItems.length === 0) {
    return "diagnostic";
  }

  const allGrammar = sessionItems.every((item) => item.section === "grammar");
  const allParticle = sessionItems.every((item) => item.section === "particle");

  if (allGrammar) {
    return "grammarDuel";
  }

  if (allParticle) {
    return "particleDuel";
  }

  return "diagnostic";
}

export function getSessionReportTitle(sessionKind: SessionKind) {
  if (sessionKind === "grammarDuel") {
    return "Grammar Duel Report";
  }

  if (sessionKind === "particleDuel") {
    return "Particle Duel Report";
  }

  return "Báo cáo buổi test";
}

export function labelConfusionPair(pair: string) {
  const labels: Record<string, string> = {
    sou_vs_you_rashii: "〜そう / 〜よう / 〜らしい",
    tame_ni_vs_you_ni: "〜ために / 〜ように",
    you_ni_shiteimasu: "〜ようにしています",
    te_aru_vs_te_oku: "〜てある / 〜ておく",
    ni_vs_de: "に / で",
    wo_vs_de: "を / で",
    e_vs_ni: "へ / に",
    wa_vs_ga: "は / が",
    to_vs_ni: "と / に",
  };

  return labels[pair] || pair;
}

export function getConfusionRule(pair: string) {
  const rules: Record<string, string> = {
    sou_vs_you_rashii:
      "〜そう = phán đoán từ dấu hiệu trực tiếp. 〜らしい = nghe được/từ nguồn tin. 〜よう = cảm giác/suy đoán tổng quát hoặc ví dụ tùy cấu trúc.",
    tame_ni_vs_you_ni:
      "〜ために thường dùng cho mục đích chủ động. 〜ように thường dùng cho mục tiêu/trạng thái/khả năng như 忘れないように.",
    you_ni_shiteimasu:
      "〜ようにしています = cố gắng duy trì thói quen. Trước ように thường dùng thể từ điển hoặc thểない.",
    te_aru_vs_te_oku:
      "〜てある nhấn mạnh trạng thái kết quả đã được làm sẵn. 〜ておく nhấn mạnh hành động chuẩn bị trước cho sau này.",
    ni_vs_de:
      "で = nơi hành động xảy ra. に = điểm đến, nơi tồn tại hoặc mốc thời gian.",
    wo_vs_de:
      "を = tân ngữ trực tiếp hoặc đường đi qua. で = nơi hành động xảy ra.",
    e_vs_ni:
      "へ nhấn mạnh hướng đi. に nhấn mạnh điểm đến cụ thể.",
    wa_vs_ga:
      "は nêu chủ đề/so sánh. が nhấn mạnh chủ ngữ mới, điều được phát hiện hoặc thông tin trọng tâm.",
    to_vs_ni:
      "と = cùng với ai đó / trích dẫn. に = hướng tới người nhận, điểm đến, mục tiêu.",
  };

  return rules[pair] || "Xem lại câu sai, đọc explanation và luyện thêm câu tương tự.";
}

export function getConfusionSuggestion(pair: string) {
  const suggestions: Record<string, string> = {
    sou_vs_you_rashii:
      "Luyện thêm Grammar Duel nhóm dấu hiệu trực tiếp vs nguồn tin. Chú ý câu có 見た目 / dấu hiệu trước mắt thường dùng 〜そう.",
    tame_ni_vs_you_ni:
      "Luyện phân biệt mục đích chủ động với 〜ために và mục tiêu/trạng thái với 〜ように.",
    you_ni_shiteimasu:
      "Ôn cấu trúc 〜ようにしています. Nhớ dùng thể từ điển trước ようにしています.",
    te_aru_vs_te_oku:
      "Luyện cặp 〜てある / 〜ておく bằng cách hỏi: câu đang nói trạng thái kết quả hay hành động chuẩn bị?",
    ni_vs_de:
      "Luyện Particle Duel に / で. Hỏi nhanh: đây là nơi hành động xảy ra hay điểm đến/nơi tồn tại?",
    wo_vs_de:
      "Luyện を / で với động từ di chuyển và hành động tại địa điểm.",
    e_vs_ni:
      "Luyện へ / に bằng cặp câu đi về hướng nào và đến điểm nào.",
    wa_vs_ga:
      "Luyện は / が qua câu giới thiệu thông tin mới và câu so sánh/chủ đề.",
    to_vs_ni:
      "Luyện と / に qua câu đi cùng ai, nói với ai, đưa cho ai.",
  };

  return suggestions[pair] || "Làm lại câu sai và luyện thêm câu tương tự.";
}

export function getRecommendedRepair(pair: string) {
  const repairs: Record<string, string[]> = {
    sou_vs_you_rashii: [
      "10 câu 〜そう: nhìn dấu hiệu trực tiếp.",
      "5 câu 〜らしい: thông tin từ tin tức/nghe nói.",
      "5 câu bẫy phân biệt 〜そう / 〜らしい.",
    ],
    tame_ni_vs_you_ni: [
      "8 câu 〜ために: mục đích chủ động.",
      "8 câu 〜ように: mục tiêu/trạng thái.",
      "5 câu bẫy 〜ために vs 〜ように.",
    ],
    you_ni_shiteimasu: [
      "10 câu 〜ようにしています với thói quen.",
      "5 câu kiểm tra thể từ điển trước ように.",
    ],
    te_aru_vs_te_oku: [
      "8 câu 〜てある: trạng thái đã được làm sẵn.",
      "8 câu 〜ておく: chuẩn bị trước.",
      "5 câu bẫy trạng thái kết quả vs hành động chuẩn bị.",
    ],
    ni_vs_de: [
      "10 câu で: nơi hành động xảy ra.",
      "10 câu に: điểm đến / nơi tồn tại.",
      "5 câu bẫy に vs で.",
    ],
    wo_vs_de: [
      "8 câu を: tân ngữ hoặc đường đi qua.",
      "8 câu で: nơi hành động xảy ra.",
    ],
    e_vs_ni: [
      "8 câu へ: hướng đi.",
      "8 câu に: điểm đến.",
    ],
  };

  return repairs[pair] || ["Làm lại câu sai.", "Luyện thêm câu tương tự cùng nhóm lỗi."];
}

function buildSelectionPatterns(
  results: StudyResult[],
  itemIds: Set<string>
): ConfusionSelectionPattern[] {
  const map: Record<string, ConfusionSelectionPattern> = {};

  for (const result of results) {
    if (result.isCorrect || !itemIds.has(result.itemId)) {
      continue;
    }

    const key = `${result.selectedAnswer}__${result.correctAnswer}`;

    if (!map[key]) {
      map[key] = {
        selectedAnswer: result.selectedAnswer,
        correctAnswer: result.correctAnswer,
        count: 0,
      };
    }

    map[key].count += 1;
  }

  return Object.values(map).sort((a, b) => b.count - a.count);
}

export function buildConfusionReport(
  results: StudyResult[],
  allItems: StudyItem[]
): ConfusionItem[] {
  const failedResults = results.filter((result) => !result.isCorrect);

  const pairMap: Record<
    string,
    {
      count: number;
      examples: string[];
      itemIds: Set<string>;
    }
  > = {};

  for (const result of failedResults) {
    const item = allItems.find((studyItem) => studyItem.id === result.itemId);

    if (!item || !item.confusionPair) {
      continue;
    }

    if (!pairMap[item.confusionPair]) {
      pairMap[item.confusionPair] = {
        count: 0,
        examples: [],
        itemIds: new Set<string>(),
      };
    }

    pairMap[item.confusionPair].count += 1;
    pairMap[item.confusionPair].itemIds.add(item.id);

    if (pairMap[item.confusionPair].examples.length < 3) {
      pairMap[item.confusionPair].examples.push(item.prompt);
    }
  }

  const totalConfusions = Object.values(pairMap).reduce(
    (sum, item) => sum + item.count,
    0
  );

  if (totalConfusions === 0) {
    return [];
  }

  return Object.entries(pairMap)
    .map(([pair, value]) => {
      return {
        pair,
        label: labelConfusionPair(pair),
        count: value.count,
        percentage: Math.round((value.count / totalConfusions) * 100),
        examples: value.examples,
        suggestion: getConfusionSuggestion(pair),
        rule: getConfusionRule(pair),
        recommendedRepair: getRecommendedRepair(pair),
        selectionPatterns: buildSelectionPatterns(results, value.itemIds),
      };
    })
    .sort((a, b) => b.count - a.count);
}