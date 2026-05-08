import type { LastSessionData } from "@/types/study";
import type { DashboardData } from "@/lib/dashboard-service";
import { formatResponseTime } from "@/lib/scoring";

type DashboardProps = {
  lastSession: LastSessionData | null;
  dashboardData: DashboardData | null;
  dashboardLoading: boolean;
  dashboardError: string;
  onStart: () => void;
  onStartGrammarDuel: () => void;
  onStartParticleDuel: () => void;
  onStartTodayMission: () => void;
  onStartMiniMock: () => void;
  onViewLastReport: () => void;
  onClearLastSession: () => void;
  onRefreshDashboard: () => void;
};

export function Dashboard({
  lastSession,
  dashboardData,
  dashboardLoading,
  dashboardError,
  onStart,
  onStartGrammarDuel,
  onStartParticleDuel,
  onStartTodayMission,
  onStartMiniMock,
  onViewLastReport,
  onClearLastSession,
  onRefreshDashboard,
}: DashboardProps) {
  const dbLastSession = dashboardData?.lastSession ?? null;
  const dbPlan = dashboardData?.lastTomorrowPlan ?? null;
  const dailyMission = dashboardData?.dailyMission ?? null;

  const reviewDueCount =
    dailyMission?.items.filter((item) => item.reason === "review_due").length ??
    0;

  const weakRepairCount =
    dailyMission?.items.filter((item) => item.reason === "weak_repair")
      .length ?? 0;

  const newItemCount =
    dailyMission?.items.filter((item) => item.reason === "new_item").length ??
    0;

  const readiness = dbLastSession
    ? `${dbLastSession.accuracy}%`
    : lastSession
    ? `${lastSession.stats.accuracy}%`
    : "Not tested";

  const dueReview = dashboardData
    ? `${dashboardData.dueReviewCount}`
    : lastSession
    ? `${lastSession.stats.failedItems.length}`
    : "0";

  const weakPoint = dashboardData?.weakestItemId
    ? dashboardData.weakestItemId
    : lastSession
    ? lastSession.stats.weakestArea
    : "Unknown";

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm tracking-[0.35em] text-cyan-300">
            JLPT TRAINING SYSTEM
          </div>

          <h1 className="mt-3 text-4xl font-bold md:text-6xl">
            JLPT N4 Diagnostic
          </h1>

          <p className="mt-3 max-w-2xl text-slate-400">
            Dashboard này đang đọc dữ liệu học từ Supabase. App sẽ dùng SRS,
            mastery score và Mini Mock Test để đánh giá năng lực JLPT N4.
          </p>
        </div>

        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/5 px-5 py-4">
          <div className="text-xs text-slate-400">Data Source</div>
          <div className="text-lg font-semibold text-cyan-100">
            Supabase Database
          </div>
        </div>
      </header>

      {dashboardLoading && (
        <section className="rounded-3xl border border-cyan-300/15 bg-cyan-300/10 px-5 py-4 text-cyan-100">
          Đang tải dashboard từ Supabase...
        </section>
      )}

      {dashboardError && (
        <section className="rounded-3xl border border-red-300/15 bg-red-300/10 px-5 py-4 text-red-100">
          {dashboardError}
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard label="N4 Readiness" value={readiness} />
        <MetricCard label="Due Review" value={dueReview} />
        <MetricCard label="Weak Point" value={weakPoint} />
        <MetricCard label="Modes" value="4" />
      </section>

      <section className="rounded-3xl border border-purple-300/15 bg-purple-300/5 p-6 shadow-2xl shadow-purple-950/20">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="text-sm tracking-[0.25em] text-purple-200">
              MINI MOCK TEST N4
            </div>

            <h2 className="mt-2 text-2xl font-bold">
              Thi thử nhanh để đo năng lực JLPT
            </h2>

            <p className="mt-2 max-w-3xl text-slate-400">
              Mini Mock Test gồm Vocabulary, Kanji, Grammar, Reading và
              Listening/Text. Sau khi làm xong, app sẽ lưu kết quả với mode
              mini_mock.
            </p>
          </div>

          <button
            onClick={onStartMiniMock}
            className="rounded-2xl bg-purple-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-purple-200"
          >
            Start Mini Mock Test
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-5">
          <MiniSectionCard title="Vocabulary" count="5" />
          <MiniSectionCard title="Kanji" count="4" />
          <MiniSectionCard title="Grammar" count="5" />
          <MiniSectionCard title="Reading" count="3" />
          <MiniSectionCard title="Listening" count="3" />
        </div>
      </section>

      <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="text-sm tracking-[0.25em] text-cyan-300">
              TODAY MISSION FROM SRS
            </div>

            <h2 className="mt-2 text-2xl font-bold">
              Hôm nay app đề xuất học gì?
            </h2>

            <p className="mt-2 max-w-3xl text-slate-400">
              Mission này được tạo từ SRS, mastery score và các item yếu trong
              database.
            </p>
          </div>

          <button
            onClick={onRefreshDashboard}
            className="rounded-2xl border border-cyan-300/20 px-5 py-3 font-bold text-cyan-100 transition hover:bg-cyan-300/10"
          >
            Refresh Data
          </button>
        </div>

        {dailyMission ? (
          <>
            <div className="mt-6 grid gap-4 md:grid-cols-4">
              <MetricCard
                label="Mission Level"
                value={formatMissionLevel(dailyMission.level)}
              />
              <MetricCard
                label="Avg Mastery"
                value={`${dailyMission.averageMastery}%`}
              />
              <MetricCard
                label="Target Size"
                value={`${dailyMission.items.length}/${dailyMission.targetSize}`}
              />
              <MetricCard label="Due Review" value={`${reviewDueCount}`} />
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
              <div className="text-xs text-slate-500">Mission Summary</div>
              <div className="mt-1 text-cyan-100">{dailyMission.summary}</div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <MissionStatCard
                title="Review Due"
                value={reviewDueCount}
                description="Câu đã tới hạn ôn theo next_review_at."
              />

              <MissionStatCard
                title="Weak Repair"
                value={weakRepairCount}
                description="Câu có mastery thấp hoặc từng sai/chậm."
              />

              <MissionStatCard
                title="New Items"
                value={newItemCount}
                description="Câu mới chưa từng học trong database."
              />
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-4">
              <div className="text-sm font-bold text-slate-100">
                Mission Preview
              </div>

              {dailyMission.items.length > 0 ? (
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  {dailyMission.items.slice(0, 8).map((item, index) => (
                    <div
                      key={`${item.itemId}-${index}`}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
                    >
                      <div className="font-semibold text-slate-100">
                        {index + 1}. {item.itemId}
                      </div>

                      <div className="mt-1 text-sm text-slate-400">
                        {formatMissionReason(item.reason)} • Priority{" "}
                        {item.priority}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-slate-400">
                  Chưa có mission item. Hãy làm một Diagnostic hoặc Duel để app
                  có dữ liệu mastery.
                </p>
              )}
            </div>

            <button
              onClick={onStartTodayMission}
              className="mt-6 w-full rounded-2xl bg-cyan-300 px-5 py-4 font-bold text-slate-950 transition hover:bg-cyan-200"
            >
              Start Today Mission
            </button>
          </>
        ) : (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-slate-400">
            Chưa tạo được Daily Mission. Hãy làm một session trước để database
            có mastery data.
          </div>
        )}
      </section>

      {dbLastSession && (
        <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
          <div className="text-sm tracking-[0.25em] text-cyan-300">
            DATABASE LAST SESSION
          </div>

          <h2 className="mt-2 text-2xl font-bold">
            Kết quả gần nhất từ Supabase
          </h2>

          <p className="mt-2 text-slate-400">
            Đây là dữ liệu thật đã lưu trong database, không phải chỉ từ
            localStorage.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <MetricCard label="Mode" value={formatMode(dbLastSession.mode)} />
            <MetricCard
              label="Accuracy"
              value={`${dbLastSession.accuracy}%`}
            />
            <MetricCard
              label="Correct / Total"
              value={`${dbLastSession.correct}/${dbLastSession.total}`}
            />
            <MetricCard
              label="Avg Time"
              value={formatResponseTime(dbLastSession.averageResponseTimeMs)}
            />
          </div>

          {dbPlan && (
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
              <div className="text-xs text-slate-500">
                Tomorrow Plan from Database
              </div>

              <div className="mt-1 font-semibold text-cyan-100">
                {dbPlan.summary}
              </div>

              {dbPlan.repair.length > 0 && (
                <div className="mt-4 space-y-2">
                  <div className="text-sm font-bold text-yellow-100">
                    Repair
                  </div>

                  {dbPlan.repair.slice(0, 3).map((item, index) => (
                    <div
                      key={`${item}-${index}`}
                      className="rounded-2xl border border-yellow-300/10 bg-yellow-300/5 px-4 py-2 text-sm text-yellow-50"
                    >
                      {index + 1}. {item}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {dashboardData && dashboardData.weakItems.length > 0 && (
            <div className="mt-5 rounded-2xl border border-red-300/10 bg-red-300/5 px-4 py-4">
              <div className="text-sm font-bold text-red-100">
                Weak Items cần ôn
              </div>

              <div className="mt-3 grid gap-2 md:grid-cols-2">
                {dashboardData.weakItems.slice(0, 6).map((item) => (
                  <div
                    key={item.itemId}
                    className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3"
                  >
                    <div className="font-semibold text-slate-100">
                      {item.itemId}
                    </div>
                    <div className="mt-1 text-sm text-slate-400">
                      Mastery: {item.masteryScore}/100 • Wrong:{" "}
                      {item.wrongCount} • Slow: {item.slowCount}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {!dbLastSession && lastSession && (
        <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
          <div className="text-sm tracking-[0.25em] text-slate-400">
            LOCAL FALLBACK
          </div>

          <h2 className="mt-2 text-2xl font-bold">Kết quả localStorage</h2>

          <p className="mt-2 text-slate-400">
            Chưa có session trong database, nên app đang hiển thị dữ liệu local
            cũ.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <MetricCard
              label="Accuracy"
              value={`${lastSession.stats.accuracy}%`}
            />
            <MetricCard
              label="Correct / Total"
              value={`${lastSession.stats.correct}/${lastSession.stats.total}`}
            />
            <MetricCard
              label="Avg Time"
              value={formatResponseTime(
                lastSession.stats.averageResponseTimeMs
              )}
            />
            <MetricCard label="Weakest" value={lastSession.stats.weakestArea} />
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <button
              onClick={onViewLastReport}
              className="rounded-2xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-200"
            >
              View Last Report
            </button>

            <button
              onClick={onClearLastSession}
              className="rounded-2xl border border-red-300/20 px-5 py-3 font-bold text-red-200 transition hover:bg-red-300/10"
            >
              Clear Local Data
            </button>

            <button
              onClick={onStart}
              className="rounded-2xl border border-white/10 px-5 py-3 font-bold text-slate-200 transition hover:bg-white/5"
            >
              Start New Diagnostic
            </button>
          </div>
        </section>
      )}

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
          <h2 className="text-2xl font-bold">Manual Practice</h2>

          <p className="mt-1 text-slate-400">
            Bạn vẫn có thể tự chọn mode thủ công nếu muốn luyện riêng.
          </p>

          <div className="mt-6 space-y-3">
            <MissionLine
              title="Diagnostic Test"
              text="Câu gốc tổng hợp"
              status="Ready"
            />
            <MissionLine
              title="Grammar Duel"
              text="〜そう / 〜よう / 〜らしい"
              status="Ready"
            />
            <MissionLine
              title="Particle Duel"
              text="に / で / を / へ"
              status="Ready"
            />
            <MissionLine
              title="Mini Mock Test"
              text="20 câu N4: vocab, kanji, grammar, reading, listening"
              status="Ready"
            />
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-4">
            <button
              onClick={onStart}
              className="rounded-2xl bg-cyan-300 px-5 py-4 font-bold text-slate-950 transition hover:bg-cyan-200"
            >
              Start Diagnostic
            </button>

            <button
              onClick={onStartGrammarDuel}
              className="rounded-2xl border border-cyan-300/30 bg-cyan-300/10 px-5 py-4 font-bold text-cyan-100 transition hover:bg-cyan-300/20"
            >
              Start Grammar Duel
            </button>

            <button
              onClick={onStartParticleDuel}
              className="rounded-2xl border border-yellow-300/30 bg-yellow-300/10 px-5 py-4 font-bold text-yellow-100 transition hover:bg-yellow-300/20"
            >
              Start Particle Duel
            </button>

            <button
              onClick={onStartMiniMock}
              className="rounded-2xl border border-purple-300/30 bg-purple-300/10 px-5 py-4 font-bold text-purple-100 transition hover:bg-purple-300/20"
            >
              Start Mini Mock
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
          <h2 className="text-2xl font-bold">What this system remembers</h2>

          <div className="mt-5 space-y-4 text-slate-300">
            <GoalItem text="Session gần nhất từ database" />
            <GoalItem text="Tomorrow Plan gần nhất" />
            <GoalItem text="Các câu mastery score thấp" />
            <GoalItem text="Today Mission từ SRS" />
            <GoalItem text="Mini Mock Test mode" />
          </div>
        </div>
      </section>
    </div>
  );
}

function formatMissionLevel(level: string) {
  const labels: Record<string, string> = {
    weak: "Weak",
    normal: "Normal",
    strong: "Strong",
  };

  return labels[level] ?? level;
}

function formatMissionReason(reason: string) {
  const labels: Record<string, string> = {
    review_due: "Review Due",
    weak_repair: "Weak Repair",
    new_item: "New Item",
  };

  return labels[reason] ?? reason;
}

function formatMode(mode: string) {
  const labels: Record<string, string> = {
    diagnostic: "Diagnostic",
    grammar_duel: "Grammar Duel",
    particle_duel: "Particle Duel",
    mistake_replay: "Mistake Replay",
    daily_mission: "Daily Mission",
    mini_mock: "Mini Mock",
  };

  return labels[mode] ?? mode;
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 truncate text-2xl font-bold">{value}</div>
    </div>
  );
}

function MiniSectionCard({ title, count }: { title: string; count: string }) {
  return (
    <div className="rounded-2xl border border-purple-300/10 bg-purple-300/5 px-4 py-3">
      <div className="text-xs text-purple-200">{title}</div>
      <div className="mt-1 text-2xl font-bold">{count}</div>
    </div>
  );
}

function MissionStatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: number;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
      <div className="text-sm text-slate-400">{title}</div>
      <div className="mt-2 text-4xl font-bold text-cyan-100">{value}</div>
      <div className="mt-2 text-sm text-slate-500">{description}</div>
    </div>
  );
}

function MissionLine({
  title,
  text,
  status,
}: {
  title: string;
  text: string;
  status: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <div>
        <div className="font-medium">{title}</div>
        <div className="text-sm text-slate-400">{text}</div>
      </div>

      <div className="rounded-full bg-cyan-300/10 px-3 py-1 text-sm text-cyan-200">
        {status}
      </div>
    </div>
  );
}

function GoalItem({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
      {text}
    </div>
  );
}