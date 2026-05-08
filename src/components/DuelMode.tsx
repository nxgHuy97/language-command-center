import type { StudyItem } from "@/types/study";

type DuelModeProps = {
  modeLabel: string;
  title: string;
  subtitle: string;
  groupLabel: string;
  items: StudyItem[];
  currentIndex: number;
  onAnswer: (choice: string) => void;
  onExit: () => void;
};

export function DuelMode({
  modeLabel,
  title,
  subtitle,
  groupLabel,
  items,
  currentIndex,
  onAnswer,
  onExit,
}: DuelModeProps) {
  const currentItem = items[currentIndex];

  if (!currentItem) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-8 text-center">
        <div className="text-sm tracking-[0.25em] text-cyan-300">
          DUEL MODE
        </div>

        <h1 className="mt-3 text-3xl font-bold">Không có câu hỏi</h1>

        <p className="mt-3 text-slate-400">
          Nhóm duel này chưa có dữ liệu câu hỏi.
        </p>

        <button
          onClick={onExit}
          className="mt-6 rounded-2xl border border-white/10 px-5 py-3 font-bold text-slate-200 hover:bg-white/5"
        >
          Về Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm tracking-[0.35em] text-cyan-300">
            {modeLabel}
          </div>

          <h1 className="mt-3 text-4xl font-bold">{title}</h1>

          <p className="mt-2 max-w-2xl text-slate-400">{subtitle}</p>
        </div>

        <button
          onClick={onExit}
          className="rounded-2xl border border-white/10 px-5 py-3 font-bold text-slate-200 hover:bg-white/5"
        >
          Thoát Duel
        </button>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Mode" value={modeLabel.replace(" DUEL", "")} />
        <MetricCard
          label="Question"
          value={`${currentIndex + 1}/${items.length}`}
        />
        <MetricCard label="Group" value={groupLabel} />
      </section>

      <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-sm text-cyan-200">
            {currentItem.title} • {currentItem.level}
          </div>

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
          {currentItem.choices.map((choice, index) => (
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
      </section>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 truncate text-2xl font-bold">{value}</div>
    </div>
  );
}