import type { MockSection, SectionScore } from "@/lib/mock-scoring";

type SectionScoreTableProps = {
  sectionScores: SectionScore[];
  weakestSections: MockSection[];
};

const SECTION_LABELS: Record<MockSection, string> = {
  vocabulary: "Vocabulary",
  kanji: "Kanji",
  grammar: "Grammar",
  reading: "Reading",
  listening: "Listening",
};

function getAccuracyTone(accuracy: number) {
  if (accuracy >= 80) {
    return "text-cyan-200";
  }

  if (accuracy >= 60) {
    return "text-yellow-200";
  }

  return "text-red-200";
}

function getBarColor(accuracy: number, isWeakest: boolean) {
  if (isWeakest) {
    return "bg-red-300";
  }

  if (accuracy >= 80) {
    return "bg-cyan-300";
  }

  if (accuracy >= 60) {
    return "bg-yellow-300";
  }

  return "bg-red-300";
}

export function SectionScoreTable({
  sectionScores,
  weakestSections,
}: SectionScoreTableProps) {
  return (
    <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm tracking-[0.35em] text-cyan-300">
            SECTION BREAKDOWN
          </div>

          <h2 className="mt-3 text-2xl font-bold">Điểm theo từng section</h2>

          <p className="mt-2 max-w-3xl text-sm text-slate-400">
            Bảng này cho biết số câu đúng, accuracy và điểm quy đổi của từng
            phần trong mini mock test.
          </p>
        </div>

        {weakestSections.length > 0 && (
          <div className="rounded-2xl border border-red-300/20 bg-red-300/5 px-4 py-3">
            <div className="text-xs text-red-200">Weakest</div>
            <div className="mt-1 font-bold text-red-100">
              {weakestSections
                .map((section) => SECTION_LABELS[section])
                .join(", ")}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-white/10">
        <div className="hidden grid-cols-[1.2fr_0.8fr_0.8fr_1fr] gap-4 border-b border-white/10 bg-white/[0.04] px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-400 md:grid">
          <div>Section</div>
          <div>Correct</div>
          <div>Accuracy</div>
          <div>Estimated</div>
        </div>

        <div className="divide-y divide-white/10">
          {sectionScores.map((sectionScore) => {
            const isWeakest = weakestSections.includes(sectionScore.section);

            return (
              <div
                key={sectionScore.section}
                className={`grid gap-3 px-5 py-4 md:grid-cols-[1.2fr_0.8fr_0.8fr_1fr] md:items-center ${
                  isWeakest ? "bg-red-300/5" : "bg-white/[0.02]"
                }`}
              >
                <div className="flex items-center justify-between gap-3 md:block">
                  <div>
                    <div className="font-bold">
                      {SECTION_LABELS[sectionScore.section]}
                    </div>

                    <div className="mt-1 text-xs text-slate-500 md:hidden">
                      {sectionScore.correct}/{sectionScore.total} câu đúng
                    </div>
                  </div>

                  {isWeakest && (
                    <span className="rounded-full bg-red-300/10 px-2 py-1 text-xs font-bold text-red-200 md:hidden">
                      Weak
                    </span>
                  )}
                </div>

                <div className="hidden font-semibold text-slate-200 md:block">
                  {sectionScore.correct}/{sectionScore.total}
                </div>

                <div>
                  <div
                    className={`text-xl font-bold ${getAccuracyTone(
                      sectionScore.accuracy
                    )}`}
                  >
                    {sectionScore.accuracy}%
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${getBarColor(
                        sectionScore.accuracy,
                        isWeakest
                      )}`}
                      style={{ width: `${sectionScore.accuracy}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 md:block">
                  <div className="text-sm text-slate-400 md:hidden">
                    Estimated
                  </div>

                  <div className="font-bold text-slate-100">
                    {sectionScore.estimatedScore}/{sectionScore.maxScore}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}