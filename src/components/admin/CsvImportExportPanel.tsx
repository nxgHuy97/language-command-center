"use client";

import { useMemo, useState } from "react";
import type { StudyItem } from "@/types/study";
import { upsertStudyItem } from "@/lib/study-items-service";
import {
  downloadQuestionBankCsv,
  validateQuestionBankCsvImport,
  type CsvImportValidationResult,
} from "@/lib/csv-utils";

type CsvImportExportPanelProps = {
  items: StudyItem[];
  onImportComplete: () => void;
};

function emptyValidation(): CsvImportValidationResult {
  return {
    validItems: [],
    errors: [],
    total: 0,
  };
}

const SAMPLE_CSV = `id,level,type,section,title,prompt,jp,reading,meaning,choices,correct_answer,explanation,mistake_type,tags,replay_group_id,replay_level,duel_group_id,confusion_pair,exam_section,exam_skill,mock_weight,is_active
admin-test-vocab-004,N4,vocabulary,vocabulary,CSV Import Vocabulary,「説明」の意味として一番近いものはどれですか。,説明,せつめい,giải thích,説明|準備|練習|運転,説明,説明 nghĩa là giải thích.,vocab_meaning_error,csv_import|mock|vocabulary|meaning|n4,csv-import-vocab,original,,,vocabulary,knowledge,1,true`;

export function CsvImportExportPanel({
  items,
  onImportComplete,
}: CsvImportExportPanelProps) {
  const [csvText, setCsvText] = useState("");
  const [validation, setValidation] =
    useState<CsvImportValidationResult>(emptyValidation);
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

  function validateText(nextCsvText: string) {
    setCsvText(nextCsvText);
    setParseError("");
    setImportMessage("");

    if (!nextCsvText.trim()) {
      setValidation(emptyValidation());
      return;
    }

    try {
      const result = validateQuestionBankCsvImport(nextCsvText);
      setValidation(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không đọc được CSV.";

      setParseError(message);
      setValidation(emptyValidation());
    }
  }

  function handleExport() {
    downloadQuestionBankCsv(items);
  }

  function fillSampleCsv() {
    validateText(SAMPLE_CSV);
  }

  async function handleFileChange(file: File | undefined) {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setParseError("Vui lòng chọn file .csv.");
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
        `Import CSV thành công ${validation.validItems.length} câu hỏi.`
      );
      setCsvText("");
      setValidation(emptyValidation());
      onImportComplete();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Import CSV thất bại.";

      setImportMessage(message);
    } finally {
      setImporting(false);
    }
  }

  return (
    <section className="rounded-3xl border border-yellow-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-yellow-950/10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-sm tracking-[0.35em] text-yellow-300">
            CSV IMPORT / EXPORT
          </div>

          <h2 className="mt-3 text-3xl font-bold">
            Google Sheets / Excel workflow
          </h2>

          <p className="mt-2 max-w-3xl text-slate-400">
            Export question bank thành CSV để chỉnh trong Excel/Google Sheets,
            hoặc import CSV để thêm/cập nhật câu hỏi vào Supabase.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={fillSampleCsv}
            className="rounded-2xl border border-yellow-300/20 px-5 py-3 font-bold text-yellow-100 transition hover:bg-yellow-300/10"
          >
            Fill Sample CSV
          </button>

          <button
            onClick={handleExport}
            className="rounded-2xl bg-yellow-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-yellow-200"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <CsvMetric label="Current Active Items" value={`${items.length}`} />
        <CsvMetric label="Preview Total" value={`${validation.total}`} />
        <CsvMetric
          label="Valid Items"
          value={`${validation.validItems.length}`}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <h3 className="font-bold text-yellow-100">CSV columns</h3>

        <p className="mt-2 break-words font-mono text-xs text-slate-400">
          id,level,type,section,title,prompt,jp,reading,meaning,choices,correct_answer,explanation,mistake_type,tags,replay_group_id,replay_level,duel_group_id,confusion_pair,exam_section,exam_skill,mock_weight,is_active
        </p>

        <p className="mt-2 text-sm text-slate-400">
          Trong CSV: <span className="font-bold text-slate-200">choices</span>{" "}
          và <span className="font-bold text-slate-200">tags</span> phân tách
          bằng dấu <span className="font-mono text-yellow-200">|</span>.
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <label className="text-xs font-semibold text-slate-400">
            Paste CSV
          </label>

          <textarea
            value={csvText}
            onChange={(event) => validateText(event.target.value)}
            placeholder={SAMPLE_CSV}
            rows={14}
            className="mt-2 w-full resize-y rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 font-mono text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-yellow-300/40"
          />
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-400">
              Upload .csv
            </label>

            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(event) => {
                void handleFileChange(event.target.files?.[0]);
                event.target.value = "";
              }}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-xl file:border-0 file:bg-yellow-300 file:px-4 file:py-2 file:font-bold file:text-slate-950"
            />
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <h3 className="font-bold text-yellow-100">Validate cơ bản</h3>

            <p className="mt-2 text-sm text-slate-400">
              Mỗi row cần có id, level, type, section, prompt, choices,
              correct_answer và mistake_type.
            </p>
          </div>

          {parseError && (
            <div className="rounded-2xl border border-red-300/20 bg-red-300/10 p-4 text-sm text-red-100">
              {parseError}
            </div>
          )}

          {validation.errors.length > 0 && (
            <div className="max-h-72 overflow-auto rounded-2xl border border-red-300/20 bg-red-300/10 p-4 text-sm text-red-100">
              <div className="font-bold">CSV validation errors</div>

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
            <div className="max-h-72 overflow-auto rounded-2xl border border-yellow-300/20 bg-yellow-300/10 p-4 text-sm text-yellow-100">
              <div className="font-bold">
                Preview {validation.validItems.length} câu hỏi hợp lệ
              </div>

              <div className="mt-3 space-y-2">
                {validation.validItems.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2"
                  >
                    <div className="font-mono text-xs text-yellow-200">
                      {item.id}
                    </div>

                    <div className="mt-1 line-clamp-2 text-slate-200">
                      {item.prompt}
                    </div>
                  </div>
                ))}
              </div>

              {validation.validItems.length > 8 && (
                <p className="mt-2 text-yellow-200">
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
            className="w-full rounded-2xl bg-yellow-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-yellow-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {importing
              ? "Đang import CSV..."
              : `Import CSV ${validation.validItems.length} câu hỏi`}
          </button>
        </div>
      </div>
    </section>
  );
}

function CsvMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
    </div>
  );
}