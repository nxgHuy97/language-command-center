import { useState } from "react";
import type { ReplayItem, ReplayStage } from "@/lib/replay";

type MistakeReplayProps = {
  items: ReplayItem[];
  onFinish: () => void;
  onBackToReport: () => void;
};

export function MistakeReplay({
  items,
  onFinish,
  onBackToReport,
}: MistakeReplayProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean | null>(null);

  const currentItem = items[currentIndex];

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-8 text-center shadow-2xl shadow-cyan-950/20">
        <div className="text-sm tracking-[0.25em] text-cyan-300">
          MISTAKE REPLAY
        </div>

        <h1 className="mt-3 text-3xl font-bold">Không có câu sai để replay</h1>

        <p className="mt-3 text-slate-400">
          Session này không có câu sai, nên bạn không cần làm lại lỗi cũ.
        </p>

        <button
          onClick={onBackToReport}
          className="mt-6 rounded-2xl border border-white/10 px-5 py-3 font-bold text-slate-200 transition hover:bg-white/5"
        >
          Quay lại Report
        </button>
      </div>
    );
  }

  function answer(choice: string) {
    if (!currentItem || selectedAnswer) {
      return;
    }

    const correct = choice === currentItem.correctAnswer;

    setSelectedAnswer(choice);
    setIsCurrentCorrect(correct);
    setAnsweredCount((value) => value + 1);

    if (correct) {
      setCorrectCount((value) => value + 1);
    }
  }

  function nextQuestion() {
    setSelectedAnswer(null);
    setIsCurrentCorrect(null);

    if (currentIndex >= items.length - 1) {
      onFinish();
      return;
    }

    setCurrentIndex((value) => value + 1);
  }

  const originalCount = items.filter(
    (item) => item.replayStage === "original"
  ).length;

  const similarCount = items.filter(
    (item) => item.replayStage === "similar"
  ).length;

  const trapCount = items.filter((item) => item.replayStage === "trap").length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm tracking-[0.35em] text-cyan-300">
            MISTAKE REPLAY
          </div>

          <h1 className="mt-3 text-4xl font-bold">Luyện lại lỗi sai</h1>

          <p className="mt-2 max-w-2xl text-slate-400">
            Replay 3 tầng: làm lại câu sai cũ, làm câu tương tự, rồi gặp câu
            bẫy cùng nhóm lỗi. Mục tiêu là hiểu pattern thật, không học vẹt.
          </p>
        </div>

        <div className="rounded-3xl border border-cyan-300/15 bg-cyan-300/5 px-5 py-4">
          <div className="text-xs text-slate-400">Replay Progress</div>
          <div className="mt-1 text-lg font-bold text-cyan-100">
            {currentIndex + 1} / {items.length}
          </div>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-5">
        <MetricCard label="Total Replay" value={`${items.length}`} />
        <MetricCard label="Stage 1" value={`${originalCount}`} />
        <MetricCard label="Stage 2" value={`${similarCount}`} />
        <MetricCard label="Stage 3" value={`${trapCount}`} />
        <MetricCard label="Correct" value={`${correctCount}`} />
      </section>

      <ReplayStageTimeline currentStage={currentItem.replayStage} />

      <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <ReplayStageBadge stage={currentItem.replayStage} />

          <div className="text-sm text-slate-400">
            Question {currentIndex + 1} / {items.length}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="text-4xl font-bold text-white">{currentItem.jp}</div>

          {currentItem.reading && (
            <div className="mt-3 text-lg text-cyan-200">
              {currentItem.reading}
            </div>
          )}

          <div className="mt-8 text-xl text-slate-100">
            {currentItem.prompt}
          </div>
        </div>

        <div className="mt-6 grid gap-3">
          {currentItem.choices.map((choice, index) => {
            const isSelected = selectedAnswer === choice;
            const isCorrectAnswer = choice === currentItem.correctAnswer;

            let stateClass =
              "border-white/10 bg-white/[0.03] hover:border-cyan-300/50 hover:bg-cyan-300/10";

            if (selectedAnswer) {
              if (isCorrectAnswer) {
                stateClass = "border-cyan-300/50 bg-cyan-300/10";
              } else if (isSelected && !isCorrectAnswer) {
                stateClass = "border-red-300/50 bg-red-300/10";
              } else {
                stateClass = "border-white/10 bg-white/[0.02] opacity-70";
              }
            }

            return (
              <button
                key={choice}
                onClick={() => answer(choice)}
                disabled={!!selectedAnswer}
                className={`rounded-2xl border px-5 py-4 text-left text-lg transition ${stateClass}`}
              >
                <span className="mr-3 text-cyan-300">
                  {String.fromCharCode(65 + index)}.
                </span>
                {choice}
              </button>
            );
          })}
        </div>

        {selectedAnswer && (
          <div
            className={`mt-6 rounded-3xl border px-5 py-4 ${
              isCurrentCorrect
                ? "border-cyan-300/15 bg-cyan-300/5"
                : "border-red-300/15 bg-red-300/5"
            }`}
          >
            <div
              className={`font-bold ${
                isCurrentCorrect ? "text-cyan-200" : "text-red-200"
              }`}
            >
              {isCurrentCorrect ? "Đúng rồi." : "Chưa đúng."}
            </div>

            <div className="mt-2 text-slate-300">
              Đáp án đúng:{" "}
              <span className="font-semibold text-white">
                {currentItem.correctAnswer}
              </span>
            </div>

            <div className="mt-3 text-sm text-slate-400">
              {currentItem.explanation}
            </div>

            <ReplayStageExplanation stage={currentItem.replayStage} />

            <button
              onClick={nextQuestion}
              className="mt-5 rounded-2xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-200"
            >
              {currentIndex >= items.length - 1
                ? "Kết thúc Replay"
                : "Câu tiếp theo"}
            </button>
          </div>
        )}
      </section>

      <button
        onClick={onBackToReport}
        className="rounded-2xl border border-white/10 px-5 py-3 font-bold text-slate-200 transition hover:bg-white/5"
      >
        Quay lại Report
      </button>
    </div>
  );
}

function ReplayStageTimeline({ currentStage }: { currentStage: ReplayStage }) {
  const stages: { key: ReplayStage; title: string; text: string }[] = [
    {
      key: "original",
      title: "Stage 1",
      text: "Original",
    },
    {
      key: "similar",
      title: "Stage 2",
      text: "Similar",
    },
    {
      key: "trap",
      title: "Stage 3",
      text: "Trap",
    },
  ];

  return (
    <section className="grid gap-3 md:grid-cols-3">
      {stages.map((stage) => {
        const active = stage.key === currentStage;

        return (
          <div
            key={stage.key}
            className={`rounded-3xl border px-5 py-4 ${
              active
                ? "border-cyan-300/30 bg-cyan-300/10"
                : "border-white/10 bg-slate-900/80"
            }`}
          >
            <div
              className={`text-xs ${
                active ? "text-cyan-200" : "text-slate-500"
              }`}
            >
              {stage.title}
            </div>
            <div className="mt-1 text-lg font-bold">{stage.text}</div>
          </div>
        );
      })}
    </section>
  );
}

function ReplayStageBadge({ stage }: { stage: ReplayStage }) {
  if (stage === "original") {
    return (
      <div className="rounded-full border border-red-300/20 bg-red-300/10 px-3 py-1 text-sm text-red-200">
        Level 1 • Original Mistake
      </div>
    );
  }

  if (stage === "similar") {
    return (
      <div className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-sm text-cyan-200">
        Level 2 • Similar Pattern
      </div>
    );
  }

  return (
    <div className="rounded-full border border-yellow-300/20 bg-yellow-300/10 px-3 py-1 text-sm text-yellow-200">
      Level 3 • Trap Question
    </div>
  );
}

function ReplayStageExplanation({ stage }: { stage: ReplayStage }) {
  if (stage === "original") {
    return (
      <div className="mt-4 rounded-2xl border border-red-300/10 bg-red-300/5 px-4 py-3 text-sm text-red-100">
        Đây là câu bạn đã sai trong bài test. Mục tiêu là sửa lại lỗi cũ ngay.
      </div>
    );
  }

  if (stage === "similar") {
    return (
      <div className="mt-4 rounded-2xl border border-cyan-300/10 bg-cyan-300/5 px-4 py-3 text-sm text-cyan-100">
        Đây là câu tương tự cùng nhóm lỗi. Nếu bạn làm đúng câu này, nghĩa là
        bạn bắt đầu hiểu pattern, không chỉ nhớ câu cũ.
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-2xl border border-yellow-300/10 bg-yellow-300/5 px-4 py-3 text-sm text-yellow-100">
      Đây là câu bẫy cùng nhóm lỗi. Nó kiểm tra xem bạn có thật sự phân biệt
      được pattern hay chỉ đang chọn theo cảm giác.
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
    </div>
  );
}