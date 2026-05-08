import type { StudyItem } from "@/types/study";

export function getGrammarDuelItems(
  allItems: StudyItem[],
  duelGroupId: string
) {
  return allItems.filter(
    (item) => item.section === "grammar" && item.duelGroupId === duelGroupId
  );
}

export function getParticleDuelItems(
  allItems: StudyItem[],
  duelGroupId: string
) {
  return allItems.filter(
    (item) => item.section === "particle" && item.duelGroupId === duelGroupId
  );
}