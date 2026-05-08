import type { StudyItem, StudyResult } from "@/types/study";

export type ReplayStage = "original" | "similar" | "trap";

export type ReplayItem = StudyItem & {
  replayStage: ReplayStage;
};

export function generateReplayItems(
  results: StudyResult[],
  allItems: StudyItem[]
): ReplayItem[] {
  const failedResults = results.filter((result) => !result.isCorrect);
  const replayItems: ReplayItem[] = [];
  const addedIds = new Set<string>();

  for (const failedResult of failedResults) {
    const originalItem = allItems.find((item) => item.id === failedResult.itemId);

    if (!originalItem) {
      continue;
    }

    addReplayItem(replayItems, addedIds, originalItem, "original");

    if (!originalItem.replayGroupId) {
      continue;
    }

    const similarItems = allItems.filter(
      (item) =>
        item.replayGroupId === originalItem.replayGroupId &&
        item.replayLevel === "similar"
    );

    for (const similarItem of similarItems) {
      addReplayItem(replayItems, addedIds, similarItem, "similar");
    }

    const trapItems = allItems.filter(
      (item) =>
        item.replayGroupId === originalItem.replayGroupId &&
        item.replayLevel === "trap"
    );

    for (const trapItem of trapItems) {
      addReplayItem(replayItems, addedIds, trapItem, "trap");
    }
  }

  return replayItems;
}

function addReplayItem(
  replayItems: ReplayItem[],
  addedIds: Set<string>,
  item: StudyItem,
  replayStage: ReplayStage
) {
  if (addedIds.has(item.id)) {
    return;
  }

  replayItems.push({
    ...item,
    replayStage,
  });

  addedIds.add(item.id);
}