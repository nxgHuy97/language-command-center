"use client";

import { useMemo, useState } from "react";
import type { StudyItemInput } from "@/lib/study-items-service";

type QuestionFormMode = "create" | "edit";

type QuestionFormProps = {
  mode: QuestionFormMode;
  initialValue?: StudyItemInput;
  submitting?: boolean;
  submitError?: string;
  onSubmit: (input: StudyItemInput) => void | Promise<void>;
};

const LEVEL_OPTIONS = ["N5", "N4", "N3", "N2", "N1"];

const SECTION_OPTIONS = [
  "vocabulary",
  "kanji",
  "grammar",
  "particle",
  "reading",
  "listening",
];

const TYPE_OPTIONS = [
  "vocabulary",
  "kanji",
  "grammar",
  "particle",
  "reading",
  "listening",
];

const EXAM_SECTION_OPTIONS = [
  "",
  "vocabulary",
  "kanji",
  "grammar",
  "reading",
  "listening",
];

const EXAM_SKILL_OPTIONS = ["", "knowledge", "reading", "listening"];

const REPLAY_LEVEL_OPTIONS = ["", "original", "similar", "trap"];

function defaultValue(): StudyItemInput {
  return {
    id: "",
    level: "N4",
    type: "vocabulary",
    section: "vocabulary",
    title: "",
    prompt: "",
    jp: "",
    reading: "",
    meaning: "",
    choices: [],
    correctAnswer: "",
    explanation: "",
    mistakeType: "vocab_meaning_error",
    tags: [],
    replayGroupId: "",
    replayLevel: "",
    duelGroupId: "",
    confusionPair: "",
    examSection: "",
    examSkill: "",
    mockWeight: 1,
    isActive: true,
  };
}

function linesToArray(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function arrayToLines(value?: string[]) {
  return value?.join("\n") ?? "";
}

function normalizeOptional(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function QuestionForm({
  mode,
  initialValue,
  submitting = false,
  submitError = "",
  onSubmit,
}: QuestionFormProps) {
  const initial = useMemo(
    () => ({
      ...defaultValue(),
      ...initialValue,
      choices: initialValue?.choices ?? [],
      tags: initialValue?.tags ?? [],
    }),
    [initialValue]
  );

  const [id, setId] = useState(initial.id);
  const [level, setLevel] = useState(initial.level);
  const [type, setType] = useState(initial.type);
  const [section, setSection] = useState(initial.section);
  const [title, setTitle] = useState(initial.title);
  const [prompt, setPrompt] = useState(initial.prompt);
  const [jp, setJp] = useState(initial.jp ?? "");
  const [reading, setReading] = useState(initial.reading ?? "");
  const [meaning, setMeaning] = useState(initial.meaning ?? "");
  const [choicesText, setChoicesText] = useState(arrayToLines(initial.choices));
  const [correctAnswer, setCorrectAnswer] = useState(initial.correctAnswer);
  const [explanation, setExplanation] = useState(initial.explanation ?? "");
  const [mistakeType, setMistakeType] = useState(initial.mistakeType);
  const [tagsText, setTagsText] = useState(arrayToLines(initial.tags));
  const [replayGroupId, setReplayGroupId] = useState(
    initial.replayGroupId ?? ""
  );
  const [replayLevel, setReplayLevel] = useState(initial.replayLevel ?? "");
  const [duelGroupId, setDuelGroupId] = useState(initial.duelGroupId ?? "");
  const [confusionPair, setConfusionPair] = useState(
    initial.confusionPair ?? ""
  );
  const [examSection, setExamSection] = useState(initial.examSection ?? "");
  const [examSkill, setExamSkill] = useState(initial.examSkill ?? "");
  const [mockWeight, setMockWeight] = useState(
    String(initial.mockWeight ?? 1)
  );
  const [isActive, setIsActive] = useState(initial.isActive ?? true);
  const [localError, setLocalError] = useState("");

  function validate() {
    const choices = linesToArray(choicesText);

    if (!id.trim()) {
      return "ID không được để trống.";
    }

    if (!title.trim()) {
      return "Title không được để trống.";
    }

    if (!prompt.trim()) {
      return "Prompt không được để trống.";
    }

    if (choices.length < 2) {
      return "Choices cần ít nhất 2 dòng.";
    }

    if (!correctAnswer.trim()) {
      return "Correct Answer không được để trống.";
    }

    if (!choices.includes(correctAnswer.trim())) {
      return "Correct Answer nên trùng chính xác với một choice.";
    }

    if (!mistakeType.trim()) {
      return "Mistake Type không được để trống.";
    }

    const parsedMockWeight = Number(mockWeight);

    if (Number.isNaN(parsedMockWeight) || parsedMockWeight < 0) {
      return "Mock Weight phải là số >= 0.";
    }

    return "";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const error = validate();

    if (error) {
      setLocalError(error);
      return;
    }

    setLocalError("");

    const input: StudyItemInput = {
      id: id.trim(),
      level,
      type,
      section,
      title: title.trim(),
      prompt: prompt.trim(),
      jp: normalizeOptional(jp),
      reading: normalizeOptional(reading),
      meaning: normalizeOptional(meaning),
      choices: linesToArray(choicesText),
      correctAnswer: correctAnswer.trim(),
      explanation: normalizeOptional(explanation),
      mistakeType: mistakeType.trim(),
      tags: linesToArray(tagsText),
      replayGroupId: normalizeOptional(replayGroupId),
      replayLevel: normalizeOptional(replayLevel),
      duelGroupId: normalizeOptional(duelGroupId),
      confusionPair: normalizeOptional(confusionPair),
      examSection: normalizeOptional(examSection),
      examSkill: normalizeOptional(examSkill),
      mockWeight: Number(mockWeight),
      isActive,
    };

    await onSubmit(input);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-sm tracking-[0.35em] text-cyan-300">
              ADMIN FORM
            </div>

            <h1 className="mt-3 text-4xl font-bold">
              {mode === "create" ? "Thêm câu hỏi mới" : "Sửa câu hỏi"}
            </h1>

            <p className="mt-3 max-w-3xl text-slate-400">
              Nhập dữ liệu theo format StudyItem. Choices và Tags nhập mỗi dòng
              một giá trị để dễ import/export sau này.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="/admin"
              className="rounded-2xl border border-white/10 px-5 py-3 font-bold text-slate-300 transition hover:bg-white/5"
            >
              Về Admin
            </a>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Đang lưu..."
                : mode === "create"
                ? "Tạo câu hỏi"
                : "Lưu thay đổi"}
            </button>
          </div>
        </div>

        {(localError || submitError) && (
          <div className="mt-5 rounded-2xl border border-red-300/20 bg-red-300/10 px-4 py-3 text-red-100">
            {localError || submitError}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
        <h2 className="text-2xl font-bold">Thông tin chính</h2>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <TextInput
            label="ID"
            value={id}
            onChange={setId}
            placeholder="mock-vocab-001"
            disabled={mode === "edit"}
            helper={
              mode === "edit"
                ? "ID đang khóa khi edit để tránh đổi khóa chính."
                : "ID phải là duy nhất trong database."
            }
          />

          <TextInput
            label="Title"
            value={title}
            onChange={setTitle}
            placeholder="Mini Mock Vocabulary"
          />

          <SelectInput
            label="Level"
            value={level}
            options={LEVEL_OPTIONS}
            onChange={setLevel}
          />

          <SelectInput
            label="Type"
            value={type}
            options={TYPE_OPTIONS}
            onChange={setType}
          />

          <SelectInput
            label="Section"
            value={section}
            options={SECTION_OPTIONS}
            onChange={setSection}
          />

          <TextInput
            label="Mistake Type"
            value={mistakeType}
            onChange={setMistakeType}
            placeholder="vocab_meaning_error"
          />
        </div>

        <div className="mt-4">
          <TextArea
            label="Prompt"
            value={prompt}
            onChange={setPrompt}
            placeholder="「準備」の意味として一番近いものはどれですか。"
            rows={4}
          />
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
        <h2 className="text-2xl font-bold">Nội dung học</h2>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <TextInput
            label="JP"
            value={jp}
            onChange={setJp}
            placeholder="準備"
          />

          <TextInput
            label="Reading"
            value={reading}
            onChange={setReading}
            placeholder="じゅんび"
          />

          <TextInput
            label="Meaning"
            value={meaning}
            onChange={setMeaning}
            placeholder="chuẩn bị"
          />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <TextArea
            label="Choices"
            value={choicesText}
            onChange={setChoicesText}
            placeholder={"準備\n練習\n説明\n運転"}
            rows={7}
            helper="Mỗi dòng là một đáp án."
          />

          <div className="space-y-4">
            <TextInput
              label="Correct Answer"
              value={correctAnswer}
              onChange={setCorrectAnswer}
              placeholder="準備"
              helper="Nên trùng chính xác với một dòng trong Choices."
            />

            <TextArea
              label="Explanation"
              value={explanation}
              onChange={setExplanation}
              placeholder="準備 nghĩa là chuẩn bị."
              rows={4}
            />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
        <h2 className="text-2xl font-bold">Tags / Replay / Duel</h2>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <TextArea
            label="Tags"
            value={tagsText}
            onChange={setTagsText}
            placeholder={"mock\nvocabulary\nmeaning\nyoui"}
            rows={7}
            helper="Mỗi dòng là một tag."
          />

          <div className="grid gap-4">
            <TextInput
              label="Replay Group ID"
              value={replayGroupId}
              onChange={setReplayGroupId}
              placeholder="admin-test-vocab"
            />

            <SelectInput
              label="Replay Level"
              value={replayLevel}
              options={REPLAY_LEVEL_OPTIONS}
              onChange={setReplayLevel}
            />

            <TextInput
              label="Duel Group ID"
              value={duelGroupId}
              onChange={setDuelGroupId}
              placeholder="grammar-sou-you-rashii"
            />

            <TextInput
              label="Confusion Pair"
              value={confusionPair}
              onChange={setConfusionPair}
              placeholder="sou_vs_you"
            />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
        <h2 className="text-2xl font-bold">Mock Test / Trạng thái</h2>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <SelectInput
            label="Exam Section"
            value={examSection}
            options={EXAM_SECTION_OPTIONS}
            onChange={setExamSection}
          />

          <SelectInput
            label="Exam Skill"
            value={examSkill}
            options={EXAM_SKILL_OPTIONS}
            onChange={setExamSkill}
          />

          <TextInput
            label="Mock Weight"
            value={mockWeight}
            onChange={setMockWeight}
            placeholder="1"
            inputMode="numeric"
          />
        </div>

        <label className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            className="h-4 w-4 accent-cyan-300"
          />

          <span>
            <span className="font-bold">isActive</span>
            <span className="ml-2 text-sm text-slate-400">
              Câu hỏi active sẽ được hiển thị trong question bank.
            </span>
          </span>
        </label>
      </section>

      <div className="flex flex-col gap-3 md:flex-row md:justify-end">
        <a
          href="/admin"
          className="rounded-2xl border border-white/10 px-5 py-3 text-center font-bold text-slate-300 transition hover:bg-white/5"
        >
          Hủy
        </a>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-2xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Đang lưu..."
            : mode === "create"
            ? "Tạo câu hỏi"
            : "Lưu thay đổi"}
        </button>
      </div>
    </form>
  );
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  helper,
  disabled = false,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  helper?: string;
  disabled?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-400">{label}</label>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        inputMode={inputMode}
        className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40 disabled:cursor-not-allowed disabled:opacity-60"
      />

      {helper && <div className="mt-1 text-xs text-slate-500">{helper}</div>}
    </div>
  );
}

function SelectInput({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-400">{label}</label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/40"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option === "" ? "None" : option}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 5,
  helper,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  helper?: string;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-400">{label}</label>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="mt-2 w-full resize-y rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40"
      />

      {helper && <div className="mt-1 text-xs text-slate-500">{helper}</div>}
    </div>
  );
}