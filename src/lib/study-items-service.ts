import { supabase } from "@/lib/supabase";
import type { StudyItem } from "@/types/study";

type StudyItemRow = {
  id: string;
  level: string;
  type: string;
  section: string;
  title: string;
  prompt: string;
  jp: string | null;
  reading: string | null;
  meaning: string | null;
  choices: string[];
  correct_answer: string;
  explanation: string | null;
  mistake_type: string;
  tags: string[];
  replay_group_id: string | null;
  replay_level: string | null;
  duel_group_id: string | null;
  confusion_pair: string | null;
  exam_section: string | null;
  exam_skill: string | null;
  mock_weight: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type StudyItemInput = {
  id: string;
  level: string;
  type: string;
  section: string;
  title: string;
  prompt: string;
  jp?: string;
  reading?: string;
  meaning?: string;
  choices: string[];
  correctAnswer: string;
  explanation?: string;
  mistakeType: string;
  tags: string[];
  replayGroupId?: string;
  replayLevel?: string;
  duelGroupId?: string;
  confusionPair?: string;
  examSection?: string;
  examSkill?: string;
  mockWeight?: number;
  isActive?: boolean;
};

function toArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => String(item).trim())
    .filter((item) => item.length > 0);
}

function rowToStudyItem(row: StudyItemRow): StudyItem {
  return {
    id: row.id,
    level: row.level,
    type: row.type,
    section: row.section,
    title: row.title,
    prompt: row.prompt,
    jp: row.jp ?? "",
    reading: row.reading ?? "",
    meaning: row.meaning ?? "",
    choices: toArray(row.choices),
    correctAnswer: row.correct_answer,
    explanation: row.explanation ?? "",
    mistakeType: row.mistake_type,
    tags: toArray(row.tags),
    replayGroupId: row.replay_group_id ?? undefined,
    replayLevel: row.replay_level ?? undefined,
    duelGroupId: row.duel_group_id ?? undefined,
    confusionPair: row.confusion_pair ?? undefined,
    examSection: row.exam_section ?? undefined,
    examSkill: row.exam_skill ?? undefined,
    mockWeight: row.mock_weight ?? undefined,
  } as StudyItem;
}

function inputToRow(input: StudyItemInput) {
  return {
    id: input.id,
    level: input.level,
    type: input.type,
    section: input.section,
    title: input.title,
    prompt: input.prompt,
    jp: input.jp || null,
    reading: input.reading || null,
    meaning: input.meaning || null,
    choices: input.choices,
    correct_answer: input.correctAnswer,
    explanation: input.explanation || null,
    mistake_type: input.mistakeType,
    tags: input.tags,
    replay_group_id: input.replayGroupId || null,
    replay_level: input.replayLevel || null,
    duel_group_id: input.duelGroupId || null,
    confusion_pair: input.confusionPair || null,
    exam_section: input.examSection || null,
    exam_skill: input.examSkill || null,
    mock_weight: input.mockWeight ?? 1,
    is_active: input.isActive ?? true,
  };
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export async function getStudyItems(): Promise<StudyItem[]> {
  const { data, error } = await supabase
    .from("study_items")
    .select("*")
    .eq("is_active", true)
    .order("level", { ascending: true })
    .order("section", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as StudyItemRow[]).map(rowToStudyItem);
}

export async function getStudyItemById(id: string): Promise<StudyItem | null> {
  const { data, error } = await supabase
    .from("study_items")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return rowToStudyItem(data as StudyItemRow);
}

export async function createStudyItem(
  input: StudyItemInput
): Promise<StudyItem> {
  const row = inputToRow(input);

  const { data, error } = await supabase
    .from("study_items")
    .insert(row)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return rowToStudyItem(data as StudyItemRow);
}

export async function updateStudyItem(
  id: string,
  input: StudyItemInput
): Promise<StudyItem> {
  const row = inputToRow(input);

  const { data, error } = await supabase
    .from("study_items")
    .update(row)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return rowToStudyItem(data as StudyItemRow);
}

export async function deactivateStudyItem(id: string): Promise<void> {
  const { error } = await supabase
    .from("study_items")
    .update({ is_active: false })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function reactivateStudyItem(id: string): Promise<void> {
  const { error } = await supabase
    .from("study_items")
    .update({ is_active: true })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function upsertStudyItem(
  input: StudyItemInput
): Promise<StudyItem> {
  const row = inputToRow(input);

  const { data, error } = await supabase
    .from("study_items")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return rowToStudyItem(data as StudyItemRow);
}

export async function getStudyItemsSafe(): Promise<{
  items: StudyItem[];
  error: string;
}> {
  try {
    const items = await getStudyItems();

    return {
      items,
      error: "",
    };
  } catch (error) {
    return {
      items: [],
      error: getErrorMessage(error, "Không tải được question bank."),
    };
  }
}