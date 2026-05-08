import type { ExamSection, StudyItem } from "@/types/study";

const MINI_MOCK_SECTION_LIMITS: Record<ExamSection, number> = {
  vocabulary: 5,
  kanji: 4,
  grammar: 5,
  reading: 3,
  listening: 3,
};

const MINI_MOCK_SECTION_ORDER: ExamSection[] = [
  "vocabulary",
  "kanji",
  "grammar",
  "reading",
  "listening",
];

export function getMiniMockTestItems(
  allItems: StudyItem[],
  level: "N5" | "N4" | "N3" = "N4"
): StudyItem[] {
  const result: StudyItem[] = [];
  const addedIds = new Set<string>();

  for (const section of MINI_MOCK_SECTION_ORDER) {
    const sectionItems = allItems.filter((item) => {
      return (
        item.level === level &&
        item.examSection === section &&
        item.replayLevel === "original"
      );
    });

    const limit = MINI_MOCK_SECTION_LIMITS[section];

    for (const item of sectionItems.slice(0, limit)) {
      if (addedIds.has(item.id)) {
        continue;
      }

      result.push(item);
      addedIds.add(item.id);
    }
  }

  return result;
}

export function countMiniMockSections(items: StudyItem[]) {
  return {
    vocabulary: items.filter((item) => item.examSection === "vocabulary")
      .length,
    kanji: items.filter((item) => item.examSection === "kanji").length,
    grammar: items.filter((item) => item.examSection === "grammar").length,
    reading: items.filter((item) => item.examSection === "reading").length,
    listening: items.filter((item) => item.examSection === "listening").length,
  };
}