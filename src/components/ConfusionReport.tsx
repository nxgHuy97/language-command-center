import type { ConfusionItem } from "@/types/study";
import type { SessionKind } from "@/lib/confusion";

type ConfusionReportProps = {
  items: ConfusionItem[];
  sessionKind: SessionKind;
};

export function ConfusionReport({ items, sessionKind }: ConfusionReportProps) {
  if (items.length === 0) {
    return (
      <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
        <div className="text-sm tracking-[0.25em] text-cyan-300">
          CONFUSION REPORT
        </div>

        <h2 className="mt-2 text-2xl font-bold">Cặp dễ nhầm</h2>

        <p className="mt-4 rounded-2xl border border-cyan-300/10 bg-cyan-300/5 px-4 py-3 text-cyan-100">
          Chưa phát hiện cặp dễ nhầm rõ ràng trong session này. Nếu muốn kiểm
          tra kỹ hơn, hãy làm Grammar Duel hoặc Particle Duel.
        </p>
      </section>
    );
  }

  const topConfusion = items[0];

  return (
    <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="text-sm tracking-[0.25em] text-cyan-300">
            CONFUSION REPORT
          </div>

          <h2 className="mt-2 text-2xl font-bold">
            {getHeading(sessionKind)}
          </h2>

          <p className="mt-2 max-w-3xl text-slate-400">
            Phần này chỉ ra bạn đang nhầm cặp nào, vì sao nhầm và nên sửa bằng
            bài luyện nào.
          </p>
        </div>

        <div className="rounded-3xl border border-yellow-300/10 bg-yellow-300/5 px-5 py-4">
          <div className="text-xs text-slate-400">Main Confusion</div>
          <div className="mt-1 text-lg font-bold text-yellow-100">
            {topConfusion.label}
          </div>
          <div className="mt-1 text-sm text-slate-400">
            {topConfusion.count} lần • {topConfusion.percentage}%
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {items.map((item, index) => (
          <ConfusionCard key={item.pair} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}

function getHeading(sessionKind: SessionKind) {
  if (sessionKind === "grammarDuel") {
    return "Grammar Duel Insight";
  }

  if (sessionKind === "particleDuel") {
    return "Particle Duel Insight";
  }

  return "Cặp dễ nhầm";
}

function ConfusionCard({
  item,
  index,
}: {
  item: ConfusionItem;
  index: number;
}) {
  const topPattern = item.selectionPatterns[0];

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="text-xs text-slate-500">#{index + 1}</div>

          <h3 className="mt-1 text-xl font-bold">{item.label}</h3>

          <div className="mt-2 text-sm text-slate-400">
            Sai {item.count} lần • {item.percentage}% tổng lỗi dễ nhầm
          </div>

          {topPattern && (
            <div className="mt-3 rounded-2xl border border-red-300/10 bg-red-300/5 px-4 py-3 text-sm text-red-100">
              Bạn hay chọn{" "}
              <span className="font-bold">{topPattern.selectedAnswer}</span>{" "}
              trong khi đáp án đúng là{" "}
              <span className="font-bold">{topPattern.correctAnswer}</span>.
            </div>
          )}

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-yellow-300"
              style={{ width: `${Math.max(item.percentage, 6)}%` }}
            />
          </div>
        </div>

        <div className="w-full space-y-3 lg:w-[420px]">
          <InfoBlock title="Rule" text={item.rule} />
          <InfoBlock title="Gợi ý sửa lỗi" text={item.suggestion} />
        </div>
      </div>

      {item.recommendedRepair.length > 0 && (
        <div className="mt-4 rounded-2xl border border-cyan-300/10 bg-cyan-300/5 px-4 py-3">
          <div className="text-xs text-cyan-200">Recommended Repair</div>

          <div className="mt-2 space-y-2">
            {item.recommendedRepair.map((repair, repairIndex) => (
              <div key={`${item.pair}-${repairIndex}`} className="text-sm text-cyan-50">
                {repairIndex + 1}. {repair}
              </div>
            ))}
          </div>
        </div>
      )}

      {item.examples.length > 0 && (
        <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
          <div className="text-xs text-slate-500">Ví dụ câu bạn sai</div>

          <div className="mt-2 space-y-2">
            {item.examples.map((example, exampleIndex) => (
              <div
                key={`${item.pair}-${exampleIndex}`}
                className="text-sm text-slate-300"
              >
                {exampleIndex + 1}. {example}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
      <div className="text-xs text-slate-500">{title}</div>
      <div className="mt-1 text-sm text-slate-200">{text}</div>
    </div>
  );
}