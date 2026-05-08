import type { StudyItem } from "@/types/study";
import type { StudyItemInput } from "@/lib/study-items-service";

type UnknownRecord = Record<string, unknown>;

export type QuestionImportValidationResult = {
  validItems: StudyItemInput[];
  errors: string[];
  total: number;
};

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getStringValue(
  item: UnknownRecord,
  camelKey: string,
  snakeKey?: string
) {
  const camelValue = item[camelKey];
  const snakeValue = snakeKey ? item[snakeKey] : undefined;
  const value = camelValue ?? snakeValue;

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value).trim();
  }

  return "";
}

function getOptionalStringValue(
  item: UnknownRecord,
  camelKey: string,
  snakeKey?: string
) {
  const value = getStringValue(item, camelKey, snakeKey);

  return value.length > 0 ? value : undefined;
}

function getNumberValue(
  item: UnknownRecord,
  camelKey: string,
  snakeKey: string,
  fallback: number
) {
  const value = item[camelKey] ?? item[snakeKey];

  if (typeof value === "number" && !Number.isNaN(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);

    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  return fallback;
}

function getBooleanValue(
  item: UnknownRecord,
  camelKey: string,
  snakeKey: string,
  fallback: boolean
) {
  const value = item[camelKey] ?? item[snakeKey];

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    if (value.toLowerCase() === "true") return true;
    if (value.toLowerCase() === "false") return false;
  }

  return fallback;
}

function getStringArrayValue(
  item: UnknownRecord,
  camelKey: string,
  snakeKey?: string
) {
  const value = item[camelKey] ?? (snakeKey ? item[snakeKey] : undefined);

  if (Array.isArray(value)) {
    return value
      .map((entry) => String(entry).trim())
      .filter((entry) => entry.length > 0);
  }

  if (typeof value === "string") {
    return value
      .split(/\n|\|/)
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0);
  }

  return [];
}

function studyItemToExportItem(item: StudyItem): StudyItemInput {
  return {
    id: item.id,
    level: item.level,
    type: item.type,
    section: item.section,
    title: item.title,
    prompt: item.prompt,
    jp: item.jp,
    reading: item.reading,
    meaning: item.meaning,
    choices: item.choices,
    correctAnswer: item.correctAnswer,
    explanation: item.explanation,
    mistakeType: item.mistakeType,
    tags: item.tags,
    replayGroupId: item.replayGroupId,
    replayLevel: item.replayLevel,
    duelGroupId: item.duelGroupId,
    confusionPair: item.confusionPair,
    examSection: item.examSection,
    examSkill: item.examSkill,
    mockWeight: item.mockWeight ?? 1,
    isActive: true,
  };
}

export function buildQuestionBankExport(items: StudyItem[]) {
  return {
    exportedAt: new Date().toISOString(),
    version: 1,
    total: items.length,
    items: items.map(studyItemToExportItem),
  };
}

export function downloadQuestionBankJson(items: StudyItem[]) {
  const exportData = buildQuestionBankExport(items);
  const json = JSON.stringify(exportData, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "question-bank-export.json";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

export function parseQuestionBankJson(jsonText: string): unknown[] {
  const parsed = JSON.parse(jsonText) as unknown;

  if (Array.isArray(parsed)) {
    return parsed;
  }

  if (isRecord(parsed) && Array.isArray(parsed.items)) {
    return parsed.items;
  }

  throw new Error(
    "JSON không đúng format. File phải là array câu hỏi hoặc object có field items."
  );
}

export function normalizeImportItem(
  rawItem: unknown,
  index: number
): {
  item: StudyItemInput | null;
  errors: string[];
} {
  const errors: string[] = [];

  if (!isRecord(rawItem)) {
    return {
      item: null,
      errors: [`Item #${index + 1}: không phải object hợp lệ.`],
    };
  }

  const id = getStringValue(rawItem, "id");
  const level = getStringValue(rawItem, "level") || "N4";
  const type = getStringValue(rawItem, "type");
  const section = getStringValue(rawItem, "section");
  const title = getStringValue(rawItem, "title") || id;
  const prompt = getStringValue(rawItem, "prompt");
  const choices = getStringArrayValue(rawItem, "choices");
  const correctAnswer = getStringValue(rawItem, "correctAnswer", "correct_answer");
  const mistakeType = getStringValue(rawItem, "mistakeType", "mistake_type");

  if (!id) {
    errors.push(`Item #${index + 1}: thiếu id.`);
  }

  if (!level) {
    errors.push(`Item #${index + 1}: thiếu level.`);
  }

  if (!type) {
    errors.push(`Item #${index + 1}: thiếu type.`);
  }

  if (!section) {
    errors.push(`Item #${index + 1}: thiếu section.`);
  }

  if (!prompt) {
    errors.push(`Item #${index + 1}: thiếu prompt.`);
  }

  if (choices.length < 2) {
    errors.push(`Item #${index + 1}: choices cần ít nhất 2 đáp án.`);
  }

  if (!correctAnswer) {
    errors.push(`Item #${index + 1}: thiếu correctAnswer/correct_answer.`);
  }

  if (correctAnswer && choices.length > 0 && !choices.includes(correctAnswer)) {
    errors.push(
      `Item #${index + 1}: correctAnswer "${correctAnswer}" không nằm trong choices.`
    );
  }

  if (!mistakeType) {
    errors.push(`Item #${index + 1}: thiếu mistakeType/mistake_type.`);
  }

  if (errors.length > 0) {
    return {
      item: null,
      errors,
    };
  }

  return {
    item: {
      id,
      level,
      type,
      section,
      title,
      prompt,
      jp: getOptionalStringValue(rawItem, "jp"),
      reading: getOptionalStringValue(rawItem, "reading"),
      meaning: getOptionalStringValue(rawItem, "meaning"),
      choices,
      correctAnswer,
      explanation: getOptionalStringValue(rawItem, "explanation"),
      mistakeType,
      tags: getStringArrayValue(rawItem, "tags"),
      replayGroupId: getOptionalStringValue(rawItem, "replayGroupId", "replay_group_id"),
      replayLevel: getOptionalStringValue(rawItem, "replayLevel", "replay_level"),
      duelGroupId: getOptionalStringValue(rawItem, "duelGroupId", "duel_group_id"),
      confusionPair: getOptionalStringValue(rawItem, "confusionPair", "confusion_pair"),
      examSection: getOptionalStringValue(rawItem, "examSection", "exam_section"),
      examSkill: getOptionalStringValue(rawItem, "examSkill", "exam_skill"),
      mockWeight: getNumberValue(rawItem, "mockWeight", "mock_weight", 1),
      isActive: getBooleanValue(rawItem, "isActive", "is_active", true),
    },
    errors: [],
  };
}

export function validateQuestionBankImport(
  rawItems: unknown[]
): QuestionImportValidationResult {
  const validItems: StudyItemInput[] = [];
  const errors: string[] = [];

  rawItems.forEach((rawItem, index) => {
    const result = normalizeImportItem(rawItem, index);

    if (result.item) {
      validItems.push(result.item);
    }

    errors.push(...result.errors);
  });

  return {
    validItems,
    errors,
    total: rawItems.length,
  };
}