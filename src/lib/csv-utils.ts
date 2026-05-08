import type { StudyItem } from "@/types/study";
import type { StudyItemInput } from "@/lib/study-items-service";

export type CsvImportValidationResult = {
  validItems: StudyItemInput[];
  errors: string[];
  total: number;
};

export const QUESTION_CSV_COLUMNS = [
  "id",
  "level",
  "type",
  "section",
  "title",
  "prompt",
  "jp",
  "reading",
  "meaning",
  "choices",
  "correct_answer",
  "explanation",
  "mistake_type",
  "tags",
  "replay_group_id",
  "replay_level",
  "duel_group_id",
  "confusion_pair",
  "exam_section",
  "exam_skill",
  "mock_weight",
  "is_active",
];

type CsvRow = Record<string, string>;

function escapeCsvValue(value: unknown) {
  const text = String(value ?? "");

  if (
    text.includes(",") ||
    text.includes('"') ||
    text.includes("\n") ||
    text.includes("\r")
  ) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}

function splitPipeArray(value: string) {
  return value
    .split("|")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function joinPipeArray(value?: string[]) {
  return value?.filter(Boolean).join("|") ?? "";
}

function normalizeOptional(value: string) {
  const trimmed = value.trim();

  return trimmed.length > 0 ? trimmed : undefined;
}

function parseBoolean(value: string, fallback: boolean) {
  const normalized = value.trim().toLowerCase();

  if (normalized === "true") return true;
  if (normalized === "false") return false;
  if (normalized === "1") return true;
  if (normalized === "0") return false;
  if (normalized === "yes") return true;
  if (normalized === "no") return false;

  return fallback;
}

function parseNumber(value: string, fallback: number) {
  const parsed = Number(value);

  if (Number.isNaN(parsed)) {
    return fallback;
  }

  return parsed;
}

function studyItemToCsvRow(item: StudyItem): CsvRow {
  return {
    id: item.id,
    level: item.level,
    type: item.type,
    section: item.section,
    title: item.title,
    prompt: item.prompt,
    jp: item.jp ?? "",
    reading: item.reading ?? "",
    meaning: item.meaning ?? "",
    choices: joinPipeArray(item.choices),
    correct_answer: item.correctAnswer,
    explanation: item.explanation ?? "",
    mistake_type: item.mistakeType,
    tags: joinPipeArray(item.tags),
    replay_group_id: item.replayGroupId ?? "",
    replay_level: item.replayLevel ?? "",
    duel_group_id: item.duelGroupId ?? "",
    confusion_pair: item.confusionPair ?? "",
    exam_section: item.examSection ?? "",
    exam_skill: item.examSkill ?? "",
    mock_weight: String(item.mockWeight ?? 1),
    is_active: "true",
  };
}

export function buildQuestionBankCsv(items: StudyItem[]) {
  const header = QUESTION_CSV_COLUMNS.join(",");

  const rows = items.map((item) => {
    const row = studyItemToCsvRow(item);

    return QUESTION_CSV_COLUMNS.map((column) =>
      escapeCsvValue(row[column])
    ).join(",");
  });

  return [header, ...rows].join("\n");
}

export function downloadQuestionBankCsv(items: StudyItem[]) {
  const csv = buildQuestionBankCsv(items);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "question-bank-export.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

function parseCsvLine(line: string) {
  const values: string[] = [];
  let current = "";
  let insideQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const nextChar = line[index + 1];

    if (char === '"' && insideQuotes && nextChar === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      insideQuotes = !insideQuotes;
      continue;
    }

    if (char === "," && !insideQuotes) {
      values.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current);

  return values.map((value) => value.trim());
}

function splitCsvRows(csvText: string) {
  const rows: string[] = [];
  let current = "";
  let insideQuotes = false;

  for (let index = 0; index < csvText.length; index += 1) {
    const char = csvText[index];
    const nextChar = csvText[index + 1];

    if (char === '"' && insideQuotes && nextChar === '"') {
      current += char;
      current += nextChar;
      index += 1;
      continue;
    }

    if (char === '"') {
      insideQuotes = !insideQuotes;
      current += char;
      continue;
    }

    if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (current.trim().length > 0) {
        rows.push(current);
      }

      current = "";

      if (char === "\r" && nextChar === "\n") {
        index += 1;
      }

      continue;
    }

    current += char;
  }

  if (current.trim().length > 0) {
    rows.push(current);
  }

  return rows;
}

export function parseQuestionBankCsv(csvText: string): CsvRow[] {
  const rows = splitCsvRows(csvText.trim());

  if (rows.length === 0) {
    throw new Error("CSV trống.");
  }

  const headers = parseCsvLine(rows[0]).map((header) => header.trim());

  if (!headers.includes("id")) {
    throw new Error("CSV thiếu cột id.");
  }

  return rows.slice(1).map((row) => {
    const values = parseCsvLine(row);
    const record: CsvRow = {};

    headers.forEach((header, index) => {
      record[header] = values[index] ?? "";
    });

    return record;
  });
}

function csvRowToStudyItemInput(
  row: CsvRow,
  index: number
): {
  item: StudyItemInput | null;
  errors: string[];
} {
  const errors: string[] = [];

  const id = row.id?.trim() ?? "";
  const level = row.level?.trim() || "N4";
  const type = row.type?.trim() ?? "";
  const section = row.section?.trim() ?? "";
  const title = row.title?.trim() || id;
  const prompt = row.prompt?.trim() ?? "";
  const choices = splitPipeArray(row.choices ?? "");
  const correctAnswer = row.correct_answer?.trim() ?? "";
  const mistakeType = row.mistake_type?.trim() ?? "";

  if (!id) {
    errors.push(`Row #${index + 2}: thiếu id.`);
  }

  if (!level) {
    errors.push(`Row #${index + 2}: thiếu level.`);
  }

  if (!type) {
    errors.push(`Row #${index + 2}: thiếu type.`);
  }

  if (!section) {
    errors.push(`Row #${index + 2}: thiếu section.`);
  }

  if (!prompt) {
    errors.push(`Row #${index + 2}: thiếu prompt.`);
  }

  if (choices.length < 2) {
    errors.push(`Row #${index + 2}: choices cần ít nhất 2 đáp án.`);
  }

  if (!correctAnswer) {
    errors.push(`Row #${index + 2}: thiếu correct_answer.`);
  }

  if (correctAnswer && choices.length > 0 && !choices.includes(correctAnswer)) {
    errors.push(
      `Row #${index + 2}: correct_answer "${correctAnswer}" không nằm trong choices.`
    );
  }

  if (!mistakeType) {
    errors.push(`Row #${index + 2}: thiếu mistake_type.`);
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
      jp: normalizeOptional(row.jp ?? ""),
      reading: normalizeOptional(row.reading ?? ""),
      meaning: normalizeOptional(row.meaning ?? ""),
      choices,
      correctAnswer,
      explanation: normalizeOptional(row.explanation ?? ""),
      mistakeType,
      tags: splitPipeArray(row.tags ?? ""),
      replayGroupId: normalizeOptional(row.replay_group_id ?? ""),
      replayLevel: normalizeOptional(row.replay_level ?? ""),
      duelGroupId: normalizeOptional(row.duel_group_id ?? ""),
      confusionPair: normalizeOptional(row.confusion_pair ?? ""),
      examSection: normalizeOptional(row.exam_section ?? ""),
      examSkill: normalizeOptional(row.exam_skill ?? ""),
      mockWeight: parseNumber(row.mock_weight ?? "1", 1),
      isActive: parseBoolean(row.is_active ?? "true", true),
    },
    errors: [],
  };
}

export function validateQuestionBankCsvImport(
  csvText: string
): CsvImportValidationResult {
  const rows = parseQuestionBankCsv(csvText);
  const validItems: StudyItemInput[] = [];
  const errors: string[] = [];

  rows.forEach((row, index) => {
    const result = csvRowToStudyItemInput(row, index);

    if (result.item) {
      validItems.push(result.item);
    }

    errors.push(...result.errors);
  });

  return {
    validItems,
    errors,
    total: rows.length,
  };
}