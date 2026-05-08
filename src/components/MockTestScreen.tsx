"use client";

import { useEffect, useRef, useState } from "react";
import type { StudyItem } from "@/types/study";
import { formatTimer } from "@/lib/timer";

type MockTestScreenProps = {
  item: StudyItem;
  currentIndex: number;
  total: number;
  timeLimitSeconds: number;
  onAnswer: (choice: string) => void;
  onTimeUp: () => void;
  onExit: () => void;
};

export function MockTestScreen({
  item,
  currentIndex,
  total,
  timeLimitSeconds,
  onAnswer,
  onTimeUp,
  onExit,
}: MockTestScreenProps) {
  const [remainingSeconds, setRemainingSeconds] = useState(timeLimitSeconds);
  const hasTimedOutRef = useRef(false);

  useEffect(() => {
    setRemainingSeconds(timeLimitSeconds);
    hasTimedOutRef.current = false;
  }, [timeLimitSeconds]);

  useEffect(() => {
    if (remainingSeconds <= 0) {
      if (!hasTimedOutRef.current) {
        hasTimedOutRef.current = true;
        onTimeUp();
      }

      return;
    }

    const timerId = window.setTimeout(() => {
      setRemainingSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [remainingSeconds, onTimeUp]);

  const sectionLabel = formatExamSection(item.examSection ?? item.section);
  const isDanger = remainingSeconds <= 60;
  const progressPercent = total
    ? Math.round(((currentIndex + 1) / total) * 100)
    : 0;

  return (
    <section className="rounded-3xl border border-purple-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-purple-950/20">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="text-sm tracking-[0.25em] text-purple-200">
            MINI MOCK TEST N4
          </div>

          <h1 className="mt-2 text-3xl font-bold">
            Question {currentIndex + 1} / {total}
          </h1>

          <p className="mt-2 text-slate-400">
            Section:{" "}
            <span className="font-semibold text-purple-100">
              {sectionLabel}
            </span>
          </p>
        </div>

        <div
          className={`rounded-3xl border px-5 py-4 text-right ${
            isDanger
              ? "border-red-300/30 bg-red-300/10"
              : "border-purple-300/20 bg-purple-300/10"
          }`}
        >
          <div className="text-xs text-slate-400">Time left</div>
          <div
            className={`mt-1 text-3xl font-bold ${
              isDanger ? "text-red-100" : "text-purple-100"
            }`}
          >
            {formatTimer(remainingSeconds)}
          </div>
        </div>
      </div>

      <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-purple-300 transition-all"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mt-8 rounded-3xl border border-white/10 bg-slate-950/40 p-6">
        <div className="text-sm text-slate-500">
          {item.title} • {item.level}
        </div>

        <div className="mt-4 whitespace-pre-line text-2xl font-bold leading-relaxed text-slate-50">
          {item.prompt}
        </div>

        {item.jp && (
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-slate-300">
            {item.jp}
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {item.choices.map((choice, index) => (
          <button
            key={`${item.id}-${choice}`}
            onClick={() => onAnswer(choice)}
            className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-left font-semibold text-slate-100 transition hover:border-purple-300/40 hover:bg-purple-300/10"
          >
            <span className="mr-3 text-purple-200">
              {String.fromCharCode(65 + index)}.
            </span>
            {choice}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-slate-500">
          Hết giờ app sẽ tự nộp bài với những câu bạn đã trả lời.
        </p>

        <button
          onClick={onExit}
          className="rounded-2xl border border-white/10 px-5 py-3 font-bold text-slate-300 transition hover:bg-white/5"
        >
          Exit to Dashboard
        </button>
      </div>
    </section>
  );
}

function formatExamSection(section: string) {
  const labels: Record<string, string> = {
    vocabulary: "Vocabulary",
    kanji: "Kanji",
    grammar: "Grammar",
    particle: "Particle",
    reading: "Reading",
    listening: "Listening/Text",
  };

  return labels[section] ?? section;
}