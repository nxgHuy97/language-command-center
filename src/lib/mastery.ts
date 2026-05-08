import { supabase } from "@/lib/supabase";
import {
  calculateSrsUpdate,
  type CurrentMasteryState,
  type SrsUpdate,
} from "@/lib/srs";
import type { StudyResult } from "@/types/study";

type MasteryRow = {
  id: string;
  user_id: string;
  item_id: string;
  correct_count: number;
  wrong_count: number;
  slow_count: number;
  mastery_score: number;
  last_answered_at: string | null;
  next_review_at: string | null;
  review_interval_days: number;
  ease_factor: number;
  last_result: string | null;
};

function groupResultsByItem(results: StudyResult[]) {
  const map = new Map<string, StudyResult[]>();

  for (const result of results) {
    const current = map.get(result.itemId) ?? [];
    current.push(result);
    map.set(result.itemId, current);
  }

  return map;
}

function getInitialMasteryState(existingRow: MasteryRow | null): CurrentMasteryState {
  if (!existingRow) {
    return {
      masteryScore: 50,
      reviewIntervalDays: 1,
      easeFactor: 2.5,
    };
  }

  return {
    masteryScore: existingRow.mastery_score ?? 50,
    reviewIntervalDays: existingRow.review_interval_days || 1,
    easeFactor: Number(existingRow.ease_factor || 2.5),
  };
}

function applyResultsToSrsState(
  itemResults: StudyResult[],
  initialState: CurrentMasteryState
): SrsUpdate {
  let currentState = initialState;
  let latestUpdate: SrsUpdate | null = null;

  for (const result of itemResults) {
    latestUpdate = calculateSrsUpdate(result, currentState);

    currentState = {
      masteryScore: latestUpdate.masteryScore,
      reviewIntervalDays: latestUpdate.reviewIntervalDays,
      easeFactor: latestUpdate.easeFactor,
    };
  }

  if (!latestUpdate) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + currentState.reviewIntervalDays);

    return {
      masteryScore: currentState.masteryScore,
      reviewIntervalDays: currentState.reviewIntervalDays,
      easeFactor: currentState.easeFactor,
      nextReviewAt: tomorrow.toISOString(),
      lastResult: "correct_slow",
    };
  }

  return latestUpdate;
}

export async function updateItemMastery(
  userId: string,
  results: StudyResult[]
) {
  const groupedResults = groupResultsByItem(results);

  for (const [itemId, itemResults] of groupedResults.entries()) {
    const { data: existingRow, error: selectError } = await supabase
      .from("item_mastery")
      .select(
        [
          "id",
          "user_id",
          "item_id",
          "correct_count",
          "wrong_count",
          "slow_count",
          "mastery_score",
          "last_answered_at",
          "next_review_at",
          "review_interval_days",
          "ease_factor",
          "last_result",
        ].join(", ")
      )
      .eq("user_id", userId)
      .eq("item_id", itemId)
      .maybeSingle<MasteryRow>();

    if (selectError) {
      throw new Error(
        `Failed to read item mastery for ${itemId}: ${selectError.message}`
      );
    }

    const correctIncrease = itemResults.filter(
      (result) => result.isCorrect
    ).length;

    const wrongIncrease = itemResults.filter(
      (result) => !result.isCorrect
    ).length;

    const slowIncrease = itemResults.filter(
      (result) => result.responseTimeMs > 8000
    ).length;

    const nextCorrectCount =
      (existingRow?.correct_count ?? 0) + correctIncrease;

    const nextWrongCount = (existingRow?.wrong_count ?? 0) + wrongIncrease;

    const nextSlowCount = (existingRow?.slow_count ?? 0) + slowIncrease;

    const initialSrsState = getInitialMasteryState(existingRow ?? null);
    const srsUpdate = applyResultsToSrsState(itemResults, initialSrsState);

    const now = new Date().toISOString();

    if (!existingRow) {
      const { error: insertError } = await supabase.from("item_mastery").insert({
        user_id: userId,
        item_id: itemId,
        correct_count: nextCorrectCount,
        wrong_count: nextWrongCount,
        slow_count: nextSlowCount,
        mastery_score: srsUpdate.masteryScore,
        last_answered_at: now,
        next_review_at: srsUpdate.nextReviewAt,
        review_interval_days: srsUpdate.reviewIntervalDays,
        ease_factor: srsUpdate.easeFactor,
        last_result: srsUpdate.lastResult,
      });

      if (insertError) {
        throw new Error(
          `Failed to insert item mastery for ${itemId}: ${insertError.message}`
        );
      }

      continue;
    }

    const { error: updateError } = await supabase
      .from("item_mastery")
      .update({
        correct_count: nextCorrectCount,
        wrong_count: nextWrongCount,
        slow_count: nextSlowCount,
        mastery_score: srsUpdate.masteryScore,
        last_answered_at: now,
        next_review_at: srsUpdate.nextReviewAt,
        review_interval_days: srsUpdate.reviewIntervalDays,
        ease_factor: srsUpdate.easeFactor,
        last_result: srsUpdate.lastResult,
      })
      .eq("id", existingRow.id)
      .eq("user_id", userId);

    if (updateError) {
      throw new Error(
        `Failed to update item mastery for ${itemId}: ${updateError.message}`
      );
    }
  }
}