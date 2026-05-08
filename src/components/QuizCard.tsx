import type { StudyItem } from "@/types/study";

type QuizCardProps = {
  item: StudyItem;
  currentIndex: number;
  total: number;
  onAnswer: (choice: string) => void;
};

export function QuizCard({
  item,
  currentIndex,
  total,
  onAnswer,
}: QuizCardProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center justify-between">
        <div className="text-sm text-slate-400">
          Question {currentIndex + 1} / {total}
        </div>

        <div className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-sm text-cyan-200">
          {item.title} • {item.level}
        </div>
      </div>

      <div className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="text-4xl font-bold text-white">{item.jp}</div>

          {item.reading && (
            <div className="mt-3 text-lg text-cyan-200">{item.reading}</div>
          )}

          <div className="mt-8 text-xl text-slate-100">{item.prompt}</div>
        </div>

        <div className="mt-6 grid gap-3">
          {item.choices.map((choice, index) => (
            <button
              key={choice}
              onClick={() => onAnswer(choice)}
              className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-left text-lg transition hover:border-cyan-300/50 hover:bg-cyan-300/10"
            >
              <span className="mr-3 text-cyan-300">
                {String.fromCharCode(65 + index)}.
              </span>
              {choice}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}