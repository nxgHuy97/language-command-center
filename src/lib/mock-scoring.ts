export type MockSection =
  | "vocabulary"
  | "kanji"
  | "grammar"
  | "reading"
  | "listening";

export type MockResult = {
  itemId: string;
  answer?: string;
  selectedAnswer?: string;
  isCorrect: boolean;
};

export type MockItem = {
  id: string;
  section?: string;
  examSection?: string;
  correctAnswer?: string;
  mockWeight?: number;
};

export type SectionScore = {
  section: MockSection;
  total: number;
  correct: number;
  accuracy: number;
  estimatedScore: number;
  maxScore: number;
};

export type MockTestAnalysis = {
  total: number;
  correct: number;
  accuracy: number;
  estimatedScore: number;
  readinessScore: number;
  languageKnowledgeScore: number;
  readingScore: number;
  listeningScore: number;
  sectionScores: SectionScore[];
  weakestSections: MockSection[];
};

const SECTION_ORDER: MockSection[] = [
  "vocabulary",
  "kanji",
  "grammar",
  "reading",
  "listening",
];

const SECTION_MAX_SCORES: Record<MockSection, number> = {
  vocabulary: 20,
  kanji: 20,
  grammar: 20,
  reading: 60,
  listening: 60,
};

const LANGUAGE_KNOWLEDGE_SECTIONS: MockSection[] = [
  "vocabulary",
  "kanji",
  "grammar",
];

function isMockSection(value: unknown): value is MockSection {
  return (
    value === "vocabulary" ||
    value === "kanji" ||
    value === "grammar" ||
    value === "reading" ||
    value === "listening"
  );
}

function getItemSection(item: MockItem): MockSection | null {
  if (isMockSection(item.examSection)) {
    return item.examSection;
  }

  if (isMockSection(item.section)) {
    return item.section;
  }

  return null;
}

function roundPercent(correct: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

function estimateSectionScore(
  correct: number,
  total: number,
  maxScore: number
) {
  if (total <= 0) return 0;
  return Math.round((correct / total) * maxScore);
}

function clampScore(score: number, maxScore: number) {
  return Math.max(0, Math.min(score, maxScore));
}

export function analyzeMockTest(
  results: MockResult[],
  allItems: MockItem[]
): MockTestAnalysis {
  const resultByItemId = new Map(
    results.map((result) => [result.itemId, result])
  );

  const answeredItems = allItems.filter((item) => {
    const hasResult = resultByItemId.has(item.id);
    const section = getItemSection(item);

    return hasResult && section !== null;
  });

  const total = answeredItems.length;

  const correct = answeredItems.reduce((sum, item) => {
    const result = resultByItemId.get(item.id);
    return sum + (result?.isCorrect ? 1 : 0);
  }, 0);

  const sectionScores: SectionScore[] = SECTION_ORDER.map((section) => {
    const sectionItems = answeredItems.filter(
      (item) => getItemSection(item) === section
    );

    const sectionTotal = sectionItems.length;

    const sectionCorrect = sectionItems.reduce((sum, item) => {
      const result = resultByItemId.get(item.id);
      return sum + (result?.isCorrect ? 1 : 0);
    }, 0);

    const maxScore = SECTION_MAX_SCORES[section];

    return {
      section,
      total: sectionTotal,
      correct: sectionCorrect,
      accuracy: roundPercent(sectionCorrect, sectionTotal),
      estimatedScore: clampScore(
        estimateSectionScore(sectionCorrect, sectionTotal, maxScore),
        maxScore
      ),
      maxScore,
    };
  }).filter((sectionScore) => sectionScore.total > 0);

  const languageKnowledgeScore = sectionScores
    .filter((sectionScore) =>
      LANGUAGE_KNOWLEDGE_SECTIONS.includes(sectionScore.section)
    )
    .reduce((sum, sectionScore) => sum + sectionScore.estimatedScore, 0);

  const readingScore =
    sectionScores.find((sectionScore) => sectionScore.section === "reading")
      ?.estimatedScore ?? 0;

  const listeningScore =
    sectionScores.find((sectionScore) => sectionScore.section === "listening")
      ?.estimatedScore ?? 0;

  const estimatedScore = clampScore(
    languageKnowledgeScore + readingScore + listeningScore,
    180
  );

  const readinessScore = Math.round((estimatedScore / 180) * 100);

  const lowestAccuracy =
    sectionScores.length > 0
      ? Math.min(...sectionScores.map((sectionScore) => sectionScore.accuracy))
      : 0;

  const weakestSections = sectionScores
    .filter((sectionScore) => sectionScore.accuracy === lowestAccuracy)
    .map((sectionScore) => sectionScore.section);

  return {
    total,
    correct,
    accuracy: roundPercent(correct, total),
    estimatedScore,
    readinessScore,
    languageKnowledgeScore,
    readingScore,
    listeningScore,
    sectionScores,
    weakestSections,
  };
}