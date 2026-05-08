"use client";

import { useMemo, useState } from "react";
import type { StudyItem } from "@/types/study";
import { upsertStudyItem } from "@/lib/study-items-service";
import {
  downloadQuestionBankJson,
  parseQuestionBankJson,
  validateQuestionBankImport,
  type QuestionImportValidationResult,
} from "@/lib/question-import-export";

type ImportExportPanelProps = {
  items: StudyItem[];
  onImportComplete: () => void;
};

function emptyValidation(): QuestionImportValidationResult {
  return {
    validItems: [],
    errors: [],
    total: 0,
  };
}

export function ImportExportPanel({
  items,
  onImportComplete,
}: ImportExportPanelProps) {
  const [jsonText, setJsonText] = useState("");
  const [validation, setValidation] =
    useState<QuestionImportValidationResult>(emptyValidation);
  const [parseError, setParseError] = useState("");
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");

  const canImport = useMemo(
    () =>
      validation.validItems.length > 0 &&
      validation.errors.length === 0 &&
      !parseError &&
      !importing,
    [validation, parseError, importing]
  );

  function handleExport() {
    downloadQuestionBankJson(items);
  }

  function validateText(nextJsonText: string) {
    setJsonText(nextJsonText);
    setParseError("");
    setImportMessage("");

    if (!nextJsonText.trim()) {
      setValidation(emptyValidation());
      return;
    }

    try {
      const rawItems = parseQuestionBankJson(nextJsonText);
      const result = validateQuestionBankImport(rawItems);

      setValidation(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không đọc được JSON.";

      setParseError(message);
      setValidation(emptyValidation());
    }
  }

  async function handleFileChange(file: File | undefined) {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
      setParseError("Vui lòng chọn file .json.");
      return;
    }

    const text = await file.text();

    validateText(text);
  }

  async function handleImport() {
    if (!canImport) return;

    setImporting(true);
    setImportMessage("");

    try {
      for (const item of validation.validItems) {
        await upsertStudyItem(item);
      }

      setImportMessage(
        `Import thành công ${validation.validItems.length} câu hỏi.`
      );
      setJsonText("");
      setValidation(emptyValidation());
      onImportComplete();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Import thất bại.";

      setImportMessage(message);
    } finally {
      setImporting(false);
    }
  }

  return (
    <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-sm tracking-[0.35em] text-cyan-300">
            IMPORT / EXPORT
          </div>

          <h2 className="mt-3 text-3xl font-bold">Backup question bank</h2>

          <p className="mt-2 max-w-3xl text-slate-400">
            Export toàn bộ câu hỏi active thành JSON, hoặc import JSON để seed /
            restore question bank vào Supabase.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="rounded-2xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-200"
        >
          Export JSON
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <ImportMetric label="Current Active Items" value={`${items.length}`} />
        <ImportMetric label="Preview Total" value={`${validation.total}`} />
        <ImportMetric
          label="Valid Items"
          value={`${validation.validItems.length}`}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <label className="text-xs font-semibold text-slate-400">
            Paste JSON
          </label>

          <textarea
            value={jsonText}
            onChange={(event) => validateText(event.target.value)}
            placeholder={`{
  "items": [
    {
      "id": "admin-test-vocab-003",
      "level": "N4",
      "type": "vocabulary",
      "section": "vocabulary",
      "title": "Mini Mock Vocabulary",
      "prompt": "「用意」の意味として一番近いものはどれですか。",
      "choices": ["準備", "練習", "説明", "運転"],
      "correctAnswer": "準備",
      "mistakeType": "vocab_meaning_error",
      "tags": ["mock", "vocabulary", "meaning"]
    }
  ]
}`}
            rows={14}
            className="mt-2 w-full resize-y rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 font-mono text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40"
          />
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-400">
              Upload .json
            </label>

            <input
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                void handleFileChange(event.target.files?.[0]);
                event.target.value = "";
              }}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-xl file:border-0 file:bg-cyan-300 file:px-4 file:py-2 file:font-bold file:text-slate-950"
            />
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <h3 className="font-bold text-cyan-100">Validate cơ bản</h3>

            <p className="mt-2 text-sm text-slate-400">
              Mỗi item cần có id, level, type, section, prompt, choices,
              correctAnswer/correct_answer và mistakeType/mistake_type.
            </p>
          </div>

          {parseError && (
            <div className="rounded-2xl border border-red-300/20 bg-red-300/10 p-4 text-sm text-red-100">
              {parseError}
            </div>
          )}

          {validation.errors.length > 0 && (
            <div className="max-h-72 overflow-auto rounded-2xl border border-red-300/20 bg-red-300/10 p-4 text-sm text-red-100">
              <div className="font-bold">Validation errors</div>

              <ul className="mt-2 list-disc space-y-1 pl-5">
                {validation.errors.slice(0, 20).map((error, index) => (
                  <li key={`${error}-${index}`}>{error}</li>
                ))}
              </ul>

              {validation.errors.length > 20 && (
                <p className="mt-2 text-red-200">
                  +{validation.errors.length - 20} lỗi khác.
                </p>
              )}
            </div>
          )}

          {validation.validItems.length > 0 && validation.errors.length === 0 && (
            <div className="max-h-72 overflow-auto rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm text-cyan-100">
              <div className="font-bold">
                Preview {validation.validItems.length} câu hỏi hợp lệ
              </div>

              <div className="mt-3 space-y-2">
                {validation.validItems.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2"
                  >
                    <div className="font-mono text-xs text-cyan-200">
                      {item.id}
                    </div>
                    <div className="mt-1 line-clamp-2 text-slate-200">
                      {item.prompt}
                    </div>
                  </div>
                ))}
              </div>

              {validation.validItems.length > 8 && (
                <p className="mt-2 text-cyan-200">
                  +{validation.validItems.length - 8} câu khác.
                </p>
              )}
            </div>
          )}

          {importMessage && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-200">
              {importMessage}
            </div>
          )}

          <button
            onClick={handleImport}
            disabled={!canImport}
            className="w-full rounded-2xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {importing
              ? "Đang import..."
              : `Import ${validation.validItems.length} câu hỏi`}
          </button>
        </div>
      </div>
    </section>
  );
}

function ImportMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
    </div>
  );
}