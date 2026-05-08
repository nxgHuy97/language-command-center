import { supabase } from "@/lib/supabase";

export type DueReviewItem = {
  itemId: string;
  masteryScore: number;
  nextReviewAt: string;
  wrongCount: number;
  slowCount: number;
};

export type WeakMasteryItem = {
  itemId: string;
  masteryScore: number;
  wrongCount: number;
  slowCount: number;
};

export type MasterySummary = {
  averageMastery: number;
  totalItems: number;
};

type ItemMasteryDueRow = {
  item_id: string;
  mastery_score: number;
  next_review_at: string;
  wrong_count: number;
  slow_count: number;
};

type ItemMasteryWeakRow = {
  item_id: string;
  mastery_score: number;
  wrong_count: number;
  slow_count: number;
};

type ItemMasterySummaryRow = {
  mastery_score: number;
};

export async function getDueReviewItems(
  userId: string,
  limit = 20
): Promise<DueReviewItem[]> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("item_mastery")
    .select("item_id, mastery_score, next_review_at, wrong_count, slow_count")
    .eq("user_id", userId)
    .lte("next_review_at", now)
    .order("mastery_score", { ascending: true })
    .order("next_review_at", { ascending: true })
    .limit(limit)
    .returns<ItemMasteryDueRow[]>();

  if (error) {
    throw new Error(`Failed to load due review items: ${error.message}`);
  }

  return (data ?? []).map((item) => ({
    itemId: item.item_id,
    masteryScore: item.mastery_score,
    nextReviewAt: item.next_review_at,
    wrongCount: item.wrong_count,
    slowCount: item.slow_count,
  }));
}

export async function getWeakMasteryItems(
  userId: string,
  limit = 20
): Promise<WeakMasteryItem[]> {
  const { data, error } = await supabase
    .from("item_mastery")
    .select("item_id, mastery_score, wrong_count, slow_count")
    .eq("user_id", userId)
    .lt("mastery_score", 60)
    .order("mastery_score", { ascending: true })
    .order("wrong_count", { ascending: false })
    .limit(limit)
    .returns<ItemMasteryWeakRow[]>();

  if (error) {
    throw new Error(`Failed to load weak mastery items: ${error.message}`);
  }

  return (data ?? []).map((item) => ({
    itemId: item.item_id,
    masteryScore: item.mastery_score,
    wrongCount: item.wrong_count,
    slowCount: item.slow_count,
  }));
}

export async function getMasterySummary(
  userId: string
): Promise<MasterySummary> {
  const { data, error } = await supabase
    .from("item_mastery")
    .select("mastery_score")
    .eq("user_id", userId)
    .returns<ItemMasterySummaryRow[]>();

  if (error) {
    throw new Error(`Failed to load mastery summary: ${error.message}`);
  }

  const rows = data ?? [];

  if (rows.length === 0) {
    return {
      averageMastery: 0,
      totalItems: 0,
    };
  }

  const averageMastery = Math.round(
    rows.reduce((sum, item) => sum + item.mastery_score, 0) / rows.length
  );

  return {
    averageMastery,
    totalItems: rows.length,
  };
}

export async function getAnsweredItemIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from("item_mastery")
    .select("item_id")
    .eq("user_id", userId)
    .returns<{ item_id: string }[]>();

  if (error) {
    throw new Error(`Failed to load answered item ids: ${error.message}`);
  }

  return (data ?? []).map((item) => item.item_id);
}