import { useMemo } from "react";
import type {
  SessionStats,
  StudyResult,
  TomorrowPlan as TomorrowPlanType,
} from "@/types/study";
import {
  formatResponseTime,
  getReactionColor,
  getReactionLabel,
} from "@/lib/scoring";
import { labelMistakeType } from "@/lib/adaptive";
import { buildErrorMap } from "@/lib/error-map";
import {
  buildConfusionReport,
  detectSessionKind,
  getSessionReportTitle,
} from "@/lib/confusion";
import { analyzeMockTest, type MockSection } from "@/lib/mock-scoring";
import { calculateExamReadiness } from "@/lib/exam-readiness";
import { japaneseN4Items } from "@/data/japanese-n4";
import { ErrorMap } from "@/components/ErrorMap";
import { ConfusionReport } from "@/components/ConfusionReport";
import { TomorrowPlan } from "@/components/TomorrowPlan";
import { ExamReadinessCard } from "@/components/ExamReadinessCard";

type SessionReportProps = {
  stats: SessionStats;
  results: StudyResult[];
  tomorrowPlan: TomorrowPlanType;
  onRestart: () => void;
  onBackHome: () => void;
  onStartReplay: () => void;
};

const SECTION_LABELS: Record<MockSection, string> = {
  vocabulary: "Vocabulary",
  kanji: "Kanji",
  grammar: "Grammar",
  reading: "Reading",
  listening: "Listening",
};

export function SessionReport({
  stats,
  results,
  tomorrowPlan,
  onRestart,
  onBackHome,
  onStartReplay,
}: SessionReportProps) {
  const errorMapItems = useMemo(() => buildErrorMap(results), [results]);

  const confusionItems = useMemo(
    () => buildConfusionReport(results, japaneseN4Items),
    [results]
  );

  const sessionKind = useMemo(
    () => detectSessionKind(results, japaneseN4Items),
    [results]
  );

  const isMockSession = useMemo(
    () => results.some((result) => result.itemId.startsWith("mock-")),
    [results]
  );

  const mockAnalysis = useMemo(() => {
    if (!isMockSession) return null;

    const mockResults = results.map((result) => ({
      itemId: result.itemId,
      answer: result.selectedAnswer,
      selectedAnswer: result.selectedAnswer,
      isCorrect: result.isCorrect,
    }));

    return analyzeMockTest(mockResults, japaneseN4Items);
  }, [isMockSession, results]);

  const examReadiness = useMemo(() => {
    if (!mockAnalysis) return null;

    return calculateExamReadiness({
      mockAccuracy: mockAnalysis.accuracy,
      averageMastery: stats.accuracy,
      averageResponseTimeMs: stats.averageResponseTimeMs,
      sectionAccuracies: mockAnalysis.sectionScores.map(
        (sectionScore) => sectionScore.accuracy
      ),
    });
  }, [mockAnalysis, stats.accuracy, stats.averageResponseTimeMs]);

  const reportTitle = getSessionReportTitle(sessionKind);
  const hasWrongAnswers = stats.failedItems.length > 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm tracking-[0.35em] text-cyan-300">
            SESSION REPORT
          </div>

          <h1 className="mt-3 text-4xl font-bold">{reportTitle}</h1>

          <p className="mt-2 max-w-3xl text-slate-400">
            Report này giúp bạn biết đúng/sai, chậm ở đâu, sai nhóm lỗi nào và
            đang nhầm cặp nào.
          </p>
        </div>

        <button
          onClick={onStartReplay}
          disabled={!hasWrongAnswers}
          className={`rounded-2xl px-5 py-3 font-bold transition ${
            hasWrongAnswers
              ? "bg-red-300 text-slate-950 hover:bg-red-200"
              : "cursor-not-allowed border border-white/10 text-slate-500"
          }`}
        >
          Replay Mistakes
        </button>
      </header>

      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Accuracy" value={`${stats.accuracy}%`} />
        <MetricCard
          label="Correct / Total"
          value={`${stats.correct}/${stats.total}`}
        />
        <MetricCard
          label="Avg Response"
          value={formatResponseTime(stats.averageResponseTimeMs)}
        />
        <MetricCard label="Wrong" value={`${stats.wrong}`} />
      </section>

      {examReadiness && (
        <ExamReadinessCard
          readiness={examReadiness.readiness}
          estimatedScore={examReadiness.estimatedScore}
          passChance={examReadiness.passChance}
          mockAccuracy={examReadiness.mockAccuracy}
          averageMastery={examReadiness.averageMastery}
          speedScore={examReadiness.speedScore}
          balanceScore={examReadiness.balanceScore}
        />
      )}

      {mockAnalysis && (
        <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-bold">Section Scores</h2>

              <p className="mt-2 text-sm text-slate-400">
                Điểm từng section giúp bạn biết phần nào đang yếu nhất để ưu
                tiên ôn tiếp.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
                <div className="text-xs text-slate-500">
                  Language Knowledge
                </div>

                <div className="text-2xl font-bold text-cyan-200">
                  {mockAnalysis.languageKnowledgeScore}/60
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
                <div className="text-xs text-slate-500">
                  Reading + Listening
                </div>

                <div className="text-2xl font-bold text-cyan-200">
                  {mockAnalysis.readingScore + mockAnalysis.listeningScore}
                  /120
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {mockAnalysis.sectionScores.map((sectionScore) => {
              const isWeakest = mockAnalysis.weakestSections.includes(
                sectionScore.section
              );

              return (
                <div
                  key={sectionScore.section}
                  className={`rounded-3xl border p-4 ${
                    isWeakest
                      ? "border-red-300/30 bg-red-300/5"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-bold">
                        {SECTION_LABELS[sectionScore.section]}
                      </div>

                      <div className="mt-1 text-xs text-slate-500">
                        {sectionScore.correct}/{sectionScore.total} câu đúng
                      </div>
                    </div>

                    {isWeakest && (
                      <span className="rounded-full bg-red-300/10 px-2 py-1 text-xs font-bold text-red-200">
                        Weak
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="flex items-end justify-between">
                      <div className="text-3xl font-bold">
                        {sectionScore.accuracy}%
                      </div>

                      <div className="text-right text-sm text-slate-400">
                        Est.
                        <div className="font-bold text-slate-100">
                          {sectionScore.estimatedScore}/{sectionScore.maxScore}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          isWeakest ? "bg-red-300" : "bg-cyan-300"
                        }`}
                        style={{ width: `${sectionScore.accuracy}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {mockAnalysis.weakestSections.length > 0 && (
            <div className="mt-5 rounded-3xl border border-red-300/15 bg-red-300/5 p-5">
              <h3 className="font-bold text-red-200">
                Section cần cải thiện
              </h3>

              <p className="mt-2 text-sm text-red-100">
                Bạn nên ưu tiên ôn:{" "}
                <span className="font-bold">
                  {mockAnalysis.weakestSections
                    .map((section) => SECTION_LABELS[section])
                    .join(", ")}
                </span>
                .
              </p>
            </div>
          )}
        </section>
      )}

      <ErrorMap items={errorMapItems} />

      <ConfusionReport items={confusionItems} sessionKind={sessionKind} />

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
          <h2 className="text-2xl font-bold">Performance Summary</h2>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <InfoBox label="Strongest Area" value={stats.strongestArea} />
            <InfoBox label="Weakest Area" value={stats.weakestArea} />
          </div>

          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="font-bold text-cyan-200">Detected Problems</h3>

            {stats.weakMistakes.length > 0 ? (
              <div className="mt-4 space-y-3">
                {stats.weakMistakes.map((mistake, index) => (
                  <div
                    key={`${mistake}-${index}`}
                    className="rounded-2xl border border-red-300/10 bg-red-300/5 px-4 py-3 text-red-100"
                  >
                    {index + 1}. {mistake}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-slate-400">
                Chưa phát hiện vấn đề lớn. Bạn có thể tăng nhẹ độ khó ở buổi
                sau.
              </p>
            )}
          </div>

          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="font-bold text-yellow-200">Slow Response Items</h3>

            {stats.slowItems.length > 0 ? (
              <div className="mt-4 space-y-3">
                {stats.slowItems.map((item, index) => (
                  <div
                    key={`${item.itemId}-slow-${index}`}
                    className="rounded-2xl border border-yellow-300/10 bg-yellow-300/5 px-4 py-3"
                  >
                    <div className="font-medium">
                      Q{results.findIndex((result) => result === item) + 1} •{" "}
                      {item.type}
                    </div>

                    <div className="mt-1 text-sm text-slate-400">
                      Time: {formatResponseTime(item.responseTimeMs)} •{" "}
                      {labelMistakeType(item.mistakeType)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-slate-400">
                Không có câu nào phản xạ quá chậm.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
          <h2 className="text-2xl font-bold">Wrong Answers</h2>

          {stats.failedItems.length > 0 ? (
            <div className="mt-5 space-y-3">
              {stats.failedItems.map((item, index) => (
                <div
                  key={`${item.itemId}-failed-${index}`}
                  className="rounded-2xl border border-red-300/10 bg-red-300/5 px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-semibold">
                      Q{results.findIndex((result) => result === item) + 1} •{" "}
                      {item.type}
                    </div>

                    <div className="text-sm text-red-300">
                      {formatResponseTime(item.responseTimeMs)}
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <AnswerBox label="Bạn chọn" value={item.selectedAnswer} />
                    <AnswerBox
                      label="Đáp án đúng"
                      value={item.correctAnswer}
                    />
                  </div>

                  <div className="mt-3 text-sm text-slate-400">
                    Loại lỗi: {labelMistakeType(item.mistakeType)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-cyan-300/10 bg-cyan-300/5 px-4 py-3 text-cyan-100">
              Không có câu sai trong session này.
            </p>
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
        <h2 className="text-2xl font-bold">All Question Results</h2>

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

              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <span className="rounded-full bg-white/[0.06] px-3 py-1 text-slate-300">
                  Time: {formatResponseTime(result.responseTimeMs)}
                </span>

                <span
                  className={`rounded-full bg-white/[0.06] px-3 py-1 ${getReactionColor(
                    result.reactionType
                  )}`}
                >
                  {getReactionLabel(result.reactionType)}
                </span>

                <span className="rounded-full bg-white/[0.06] px-3 py-1 text-slate-300">
                  {labelMistakeType(result.mistakeType)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <TomorrowPlan plan={tomorrowPlan} />

      <div className="grid gap-3 md:grid-cols-3">
        <button
          onClick={onStartReplay}
          disabled={!hasWrongAnswers}
          className={`rounded-2xl px-5 py-3 font-bold transition ${
            hasWrongAnswers
              ? "bg-red-300 text-slate-950 hover:bg-red-200"
              : "cursor-not-allowed border border-white/10 text-slate-500"
          }`}
        >
          Replay Mistakes
        </button>

        <button
          onClick={onRestart}
          className="rounded-2xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-200"
        >
          Làm lại test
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

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 truncate text-2xl font-bold">{value}</div>
    </div>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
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