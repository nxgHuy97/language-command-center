import { useMemo } from "react";
import type { SessionStats, StudyItem, StudyResult } from "@/types/study";
import { analyzeMockTest, type MockSection } from "@/lib/mock-scoring";
import { calculateExamReadiness } from "@/lib/exam-readiness";
import { ExamReadinessCard } from "@/components/ExamReadinessCard";
import { SectionScoreTable } from "@/components/SectionScoreTable";
import { formatResponseTime } from "@/lib/scoring";

type MockTestReportProps = {
  stats: SessionStats;
  results: StudyResult[];
  allItems: StudyItem[];
  onRestart: () => void;
  onBackHome: () => void;
};

const SECTION_LABELS: Record<MockSection, string> = {
  vocabulary: "Vocabulary",
  kanji: "Kanji",
  grammar: "Grammar",
  reading: "Reading",
  listening: "Listening",
};

function getRepairPlan(weakestSections: MockSection[]) {
  const repairItems: string[] = [];

  if (weakestSections.includes("listening")) {
    repairItems.push("10 câu listening text");
  }

  if (weakestSections.includes("grammar")) {
    repairItems.push("12 câu grammar confusion");
  }

  if (weakestSections.includes("reading")) {
    repairItems.push("8 câu reading basic có giới hạn thời gian");
  }

  if (weakestSections.includes("vocabulary")) {
    repairItems.push("15 câu vocabulary meaning + context");
  }

  if (weakestSections.includes("kanji")) {
    repairItems.push("12 câu kanji reading + recognition");
  }

  repairItems.push("1 mini mock sau 2 ngày");

  return repairItems;
}

export function MockTestReport({
  stats,
  results,
  allItems,
  onRestart,
  onBackHome,
}: MockTestReportProps) {
  const mockAnalysis = useMemo(() => {
    const mockResults = results.map((result) => ({
      itemId: result.itemId,
      answer: result.selectedAnswer,
      selectedAnswer: result.selectedAnswer,
      isCorrect: result.isCorrect,
    }));

    return analyzeMockTest(mockResults, allItems);
  }, [results, allItems]);

  const examReadiness = useMemo(
    () =>
      calculateExamReadiness({
        mockAccuracy: mockAnalysis.accuracy,
        averageMastery: stats.accuracy,
        averageResponseTimeMs: stats.averageResponseTimeMs,
        sectionAccuracies: mockAnalysis.sectionScores.map(
          (sectionScore) => sectionScore.accuracy
        ),
      }),
    [
      mockAnalysis.accuracy,
      mockAnalysis.sectionScores,
      stats.accuracy,
      stats.averageResponseTimeMs,
    ]
  );

  const repairPlan = useMemo(
    () => getRepairPlan(mockAnalysis.weakestSections),
    [mockAnalysis.weakestSections]
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
        <div className="text-sm tracking-[0.35em] text-cyan-300">
          MINI MOCK TEST REPORT
        </div>

        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-4xl font-bold">Báo cáo thi thử JLPT N4</h1>

            <p className="mt-3 max-w-3xl text-slate-400">
              Đây là report riêng cho mini mock test. App tổng hợp điểm theo
              section, ước tính điểm JLPT, xác định phần yếu nhất và đề xuất kế
              hoạch sửa lỗi.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <TopMetric label="Accuracy" value={`${mockAnalysis.accuracy}%`} />

            <TopMetric
              label="Correct / Total"
              value={`${mockAnalysis.correct}/${mockAnalysis.total}`}
            />

            <TopMetric
              label="Avg Response"
              value={formatResponseTime(stats.averageResponseTimeMs)}
            />
          </div>
        </div>
      </header>

      <ExamReadinessCard
        readiness={examReadiness.readiness}
        estimatedScore={examReadiness.estimatedScore}
        passChance={examReadiness.passChance}
        mockAccuracy={examReadiness.mockAccuracy}
        averageMastery={examReadiness.averageMastery}
        speedScore={examReadiness.speedScore}
        balanceScore={examReadiness.balanceScore}
      />

      <SectionScoreTable
        sectionScores={mockAnalysis.sectionScores}
        weakestSections={mockAnalysis.weakestSections}
      />

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-red-300/15 bg-slate-900/80 p-6">
          <div className="text-sm tracking-[0.35em] text-red-300">
            WEAKEST SECTIONS
          </div>

          <h2 className="mt-3 text-2xl font-bold">Phần cần ưu tiên sửa</h2>

          {mockAnalysis.weakestSections.length > 0 ? (
            <div className="mt-5 space-y-3">
              {mockAnalysis.weakestSections.map((section, index) => (
                <div
                  key={section}
                  className="flex items-center justify-between rounded-2xl border border-red-300/15 bg-red-300/5 px-4 py-3"
                >
                  <div className="font-bold text-red-100">
                    {index + 1}. {SECTION_LABELS[section]}
                  </div>

                  <div className="text-sm text-red-200">Weakest</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-slate-400">
              Chưa phát hiện section yếu rõ ràng.
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6">
          <div className="text-sm tracking-[0.35em] text-cyan-300">
            RECOMMENDED REPAIR
          </div>

          <h2 className="mt-3 text-2xl font-bold">Kế hoạch sửa lỗi</h2>

          <div className="mt-5 space-y-3">
            {repairPlan.map((item, index) => (
              <div
                key={`${item}-${index}`}
                className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
              >
                <div className="font-medium">
                  {index + 1}. {item}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
        <h2 className="text-2xl font-bold">Chi tiết từng câu</h2>

        <div className="mt-5 space-y-3">
          {results.map((result, index) => (
            <div
              key={`${result.itemId}-${index}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4"
            >
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="font-semibold">
                    Q{index + 1} • {result.type}
                  </div>

                  <div className="mt-1 text-xs text-slate-500">
                    {result.itemId}
                  </div>
                </div>

                <div
                  className={
                    result.isCorrect
                      ? "font-bold text-cyan-300"
                      : "font-bold text-red-300"
                  }
                >
                  {result.isCorrect ? "Correct" : "Wrong"}
                </div>
              </div>

              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <AnswerBox label="Bạn chọn" value={result.selectedAnswer} />
                <AnswerBox label="Đáp án đúng" value={result.correctAnswer} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        <button
          onClick={onRestart}
          className="rounded-2xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-200"
        >
          Làm lại mini mock
        </button>

        <button
          onClick={onBackHome}
          className="rounded-2xl border border-white/10 px-5 py-3 text-slate-300 hover:bg-white/5"
        >
          Về Dashboard
        </button>
      </div>
    </div>
  );
}

function TopMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[150px] rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
    </div>
  );
}

function AnswerBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 font-medium">{value}</div>
    </div>
  );
}