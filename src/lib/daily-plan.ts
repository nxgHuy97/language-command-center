import type { StudyItem } from "@/types/study";
import {
  getAnsweredItemIds,
  getDueReviewItems,
  getMasterySummary,
  getWeakMasteryItems,
} from "@/lib/srs-service";

export type DailyMissionReason = "review_due" | "weak_repair" | "new_item";

export type DailyMissionItem = {
  itemId: string;
  reason: DailyMissionReason;
  priority: number;
};

export type DailyMissionLevel = "weak" | "normal" | "strong";

export type DailyMission = {
  level: DailyMissionLevel;
  averageMastery: number;
  targetSize: number;
  reviewTarget: number;
  repairTarget: number;
  newTarget: number;
  items: DailyMissionItem[];
  summary: string;
};

type GenerateDailyMissionInput = {
  userId: string;
  allItems: StudyItem[];
  targetSize?: number;
};

export async function generateDailyMission({
  userId,
  allItems,
  targetSize = 20,
}: GenerateDailyMissionInput): Promise<DailyMission> {
  const [masterySummary, dueReviewItems, weakMasteryItems, answeredItemIds] =
    await Promise.all([
      getMasterySummary(userId),
      getDueReviewItems(userId, targetSize),
      getWeakMasteryItems(userId, targetSize),
      getAnsweredItemIds(userId),
    ]);

  const level = getDailyMissionLevel(masterySummary.averageMastery);
  const ratio = getMissionRatio(level);

  const reviewTarget = Math.round(targetSize * ratio.review);
  const repairTarget = Math.round(targetSize * ratio.repair);
  const newTarget = Math.max(0, targetSize - reviewTarget - repairTarget);

  const missionItems: DailyMissionItem[] = [];
  const addedIds = new Set<string>();

  for (const item of dueReviewItems.slice(0, reviewTarget)) {
    addMissionItem(missionItems, addedIds, {
      itemId: item.itemId,
      reason: "review_due",
      priority: 100 - item.masteryScore,
    });
  }

  for (const item of weakMasteryItems) {
    if (missionItems.filter((mission) => mission.reason === "weak_repair").length >= repairTarget) {
      break;
    }

    addMissionItem(missionItems, addedIds, {
      itemId: item.itemId,
      reason: "weak_repair",
      priority: 80 - item.masteryScore + item.wrongCount * 2 + item.slowCount,
    });
  }

  const answeredSet = new Set(answeredItemIds);

  const newCandidateItems = allItems.filter((item) => {
    if (answeredSet.has(item.id)) {
      return false;
    }

    if (addedIds.has(item.id)) {
      return false;
    }

    return item.replayLevel === "original";
  });

  for (const item of newCandidateItems) {
    if (missionItems.filter((mission) => mission.reason === "new_item").length >= newTarget) {
      break;
    }

    addMissionItem(missionItems, addedIds, {
      itemId: item.id,
      reason: "new_item",
      priority: 30,
    });
  }

  // Nếu thiếu câu vì chưa có đủ due/new, fill bằng câu original chưa được thêm.
  for (const item of allItems) {
    if (missionItems.length >= targetSize) {
      break;
    }

    if (item.replayLevel !== "original") {
      continue;
    }

    addMissionItem(missionItems, addedIds, {
      itemId: item.id,
      reason: answeredSet.has(item.id) ? "weak_repair" : "new_item",
      priority: answeredSet.has(item.id) ? 40 : 20,
    });
  }

  const sortedItems = missionItems
    .slice(0, targetSize)
    .sort((a, b) => b.priority - a.priority);

  return {
    level,
    averageMastery: masterySummary.averageMastery,
    targetSize,
    reviewTarget,
    repairTarget,
    newTarget,
    items: sortedItems,
    summary: buildMissionSummary(level, sortedItems),
  };
}

function getDailyMissionLevel(averageMastery: number): DailyMissionLevel {
  if (averageMastery < 45) {
    return "weak";
  }

  if (averageMastery <= 75) {
    return "normal";
  }

  return "strong";
}

function getMissionRatio(level: DailyMissionLevel) {
  if (level === "weak") {
    return {
      review: 0.75,
      repair: 0.2,
      new: 0.05,
    };
  }

  if (level === "strong") {
    return {
      review: 0.5,
      repair: 0.2,
      new: 0.3,
    };
  }

  return {
    review: 0.6,
    repair: 0.25,
    new: 0.15,
  };
}

function addMissionItem(
  missionItems: DailyMissionItem[],
  addedIds: Set<string>,
  item: DailyMissionItem
) {
  if (addedIds.has(item.itemId)) {
    return;
  }

  missionItems.push(item);
  addedIds.add(item.itemId);
}

function buildMissionSummary(level: DailyMissionLevel, items: DailyMissionItem[]) {
  const reviewCount = items.filter((item) => item.reason === "review_due").length;
  const repairCount = items.filter((item) => item.reason === "weak_repair").length;
  const newCount = items.filter((item) => item.reason === "new_item").length;

  const levelLabel =
    level === "weak" ? "yếu" : level === "strong" ? "mạnh" : "ổn định";

  return `Hôm nay app đánh giá bạn đang ở mức ${levelLabel}: ${reviewCount} câu ôn lại, ${repairCount} câu sửa điểm yếu, ${newCount} câu mới.`;
}

export function getDailyMissionStudyItems(
  missionItems: DailyMissionItem[],
  allItems: StudyItem[]
): StudyItem[] {
  const itemMap = new Map(allItems.map((item) => [item.id, item]));

  return missionItems
    .map((missionItem) => itemMap.get(missionItem.itemId))
    .filter((item): item is StudyItem => Boolean(item));
}