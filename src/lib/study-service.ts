import { supabase } from "@/lib/supabase";
import { updateItemMastery } from "@/lib/mastery";
import type { SessionStats, StudyResult, TomorrowPlan } from "@/types/study";

export type StudyMode =
  | "diagnostic"
  | "grammar_duel"
  | "particle_duel"
  | "mistake_replay"
  | "daily_mission"
  | "mini_mock";

type SaveStudySessionInput = {
  userId: string;
  mode: StudyMode;
  results: StudyResult[];
  stats: SessionStats;
  tomorrowPlan: TomorrowPlan;
};

export async function saveStudySession({
  userId,
  mode,
  results,
  stats,
  tomorrowPlan,
}: SaveStudySessionInput) {
  const finishedAt = new Date().toISOString();

  const { data: session, error: sessionError } = await supabase
    .from("study_sessions")
    .insert({
      user_id: userId,
      mode,
      accuracy: stats.accuracy,
      total: stats.total,
      correct: stats.correct,
      wrong: stats.wrong,
      average_response_time_ms: stats.averageResponseTimeMs,
      finished_at: finishedAt,
    })
    .select("id")
    .single();

  if (sessionError) {
    throw new Error(`Failed to save study session: ${sessionError.message}`);
  }

  if (!session) {
    throw new Error("Failed to save study session: no session returned.");
  }

  const answerRows = results.map((result) => ({
    session_id: session.id,
    user_id: userId,
    item_id: result.itemId,
    type: result.type,
    mistake_type: result.mistakeType,
    selected_answer: result.selectedAnswer,
    correct_answer: result.correctAnswer,
    is_correct: result.isCorrect,
    response_time_ms: result.responseTimeMs,
    reaction_type: result.reactionType,
    tags: result.tags,
  }));

  if (answerRows.length > 0) {
    const { error: answersError } = await supabase
      .from("study_answers")
      .insert(answerRows);

    if (answersError) {
      throw new Error(`Failed to save study answers: ${answersError.message}`);
    }
  }

  const { error: tomorrowPlanError } = await supabase
    .from("tomorrow_plans")
    .insert({
      user_id: userId,
      session_id: session.id,
      summary: tomorrowPlan.summary,
      review: tomorrowPlan.review,
      repair: tomorrowPlan.repair,
      new_items: tomorrowPlan.newItems,
      warning: tomorrowPlan.warning ?? null,
    });

  if (tomorrowPlanError) {
    throw new Error(
      `Failed to save tomorrow plan: ${tomorrowPlanError.message}`
    );
  }

  await updateItemMastery(userId, results);

  return session.id as string;
}