import { supabase } from "@/lib/supabase";
import { generateDailyMission, type DailyMission } from "@/lib/daily-plan";
import { getDueReviewItems } from "@/lib/srs-service";
import { japaneseN4Items } from "@/data/japanese-n4";

export type DashboardData = {
  lastSession: {
    id: string;
    mode: string;
    accuracy: number;
    total: number;
    correct: number;
    wrong: number;
    averageResponseTimeMs: number;
    finishedAt: string | null;
  } | null;

  lastTomorrowPlan: {
    summary: string;
    review: string[];
    repair: string[];
    newItems: string[];
    warning: string | null;
    createdAt: string | null;
  } | null;

  weakItems: {
    itemId: string;
    masteryScore: number;
    correctCount: number;
    wrongCount: number;
    slowCount: number;
  }[];

  dueReviewCount: number;
  weakestItemId: string | null;
  dailyMission: DailyMission | null;
};

type StudySessionRow = {
  id: string;
  mode: string;
  accuracy: number;
  total: number;
  correct: number;
  wrong: number;
  average_response_time_ms: number;
  finished_at: string | null;
};

type TomorrowPlanRow = {
  summary: string;
  review: string[] | null;
  repair: string[] | null;
  new_items: string[] | null;
  warning: string | null;
  created_at: string | null;
};

type ItemMasteryRow = {
  item_id: string;
  mastery_score: number;
  correct_count: number;
  wrong_count: number;
  slow_count: number;
};

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const { data: lastSession, error: sessionError } = await supabase
    .from("study_sessions")
    .select(
      "id, mode, accuracy, total, correct, wrong, average_response_time_ms, finished_at"
    )
    .eq("user_id", userId)
    .order("finished_at", { ascending: false })
    .limit(1)
    .maybeSingle<StudySessionRow>();

  if (sessionError) {
    throw new Error(`Failed to load last session: ${sessionError.message}`);
  }

  const { data: lastTomorrowPlan, error: planError } = await supabase
    .from("tomorrow_plans")
    .select("summary, review, repair, new_items, warning, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<TomorrowPlanRow>();

  if (planError) {
    throw new Error(`Failed to load tomorrow plan: ${planError.message}`);
  }

  const dueReviewItems = await getDueReviewItems(userId, 20);

  const dailyMission = await generateDailyMission({
    userId,
    allItems: japaneseN4Items,
    targetSize: 20,
  });

  const { data: weakItems, error: masteryError } = await supabase
    .from("item_mastery")
    .select("item_id, mastery_score, correct_count, wrong_count, slow_count")
    .eq("user_id", userId)
    .lt("mastery_score", 60)
    .order("mastery_score", { ascending: true })
    .limit(10)
    .returns<ItemMasteryRow[]>();

  if (masteryError) {
    throw new Error(`Failed to load item mastery: ${masteryError.message}`);
  }

  const mappedWeakItems =
    weakItems?.map((item) => ({
      itemId: item.item_id,
      masteryScore: item.mastery_score,
      correctCount: item.correct_count,
      wrongCount: item.wrong_count,
      slowCount: item.slow_count,
    })) ?? [];

  return {
    lastSession: lastSession
      ? {
          id: lastSession.id,
          mode: lastSession.mode,
          accuracy: lastSession.accuracy,
          total: lastSession.total,
          correct: lastSession.correct,
          wrong: lastSession.wrong,
          averageResponseTimeMs: lastSession.average_response_time_ms,
          finishedAt: lastSession.finished_at,
        }
      : null,

    lastTomorrowPlan: lastTomorrowPlan
      ? {
          summary: lastTomorrowPlan.summary,
          review: lastTomorrowPlan.review ?? [],
          repair: lastTomorrowPlan.repair ?? [],
          newItems: lastTomorrowPlan.new_items ?? [],
          warning: lastTomorrowPlan.warning,
          createdAt: lastTomorrowPlan.created_at,
        }
      : null,

    weakItems: mappedWeakItems,
    dueReviewCount: dueReviewItems.length,
    weakestItemId:
      mappedWeakItems[0]?.itemId ?? dueReviewItems[0]?.itemId ?? null,
    dailyMission,
  };
}