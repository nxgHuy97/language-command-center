import type { PassChance } from "@/lib/exam-readiness";

type ExamReadinessCardProps = {
  readiness: number;
  estimatedScore: number;
  passChance: PassChance;
  mockAccuracy: number;
  averageMastery: number;
  speedScore: number;
  balanceScore: number;
};

function getPassChanceStyle(passChance: PassChance) {
  if (passChance === "High") {
    return "border-cyan-300/30 bg-cyan-300/10 text-cyan-100";
  }

  if (passChance === "Medium") {
    return "border-yellow-300/30 bg-yellow-300/10 text-yellow-100";
  }

  return "border-red-300/30 bg-red-300/10 text-red-100";
}

function getReadinessMessage(readiness: number, passChance: PassChance) {
  if (passChance === "High") {
    return "Bạn đang khá sẵn sàng cho N4. Hãy tiếp tục làm mock test và giữ ổn định tốc độ.";
  }

  if (passChance === "Medium") {
    return "Bạn có nền tảng ổn, nhưng vẫn cần vá section yếu trước khi thi thật.";
  }

  if (readiness >= 40) {
    return "Bạn đã có nền tảng ban đầu, nhưng cần ưu tiên sửa lỗi yếu và luyện lại Reading/Listening.";
  }

  return "Bạn nên quay lại ôn nền tảng, replay lỗi sai và làm mini mock ngắn hơn.";
}

export function ExamReadinessCard({
  readiness,
  estimatedScore,
  passChance,
  mockAccuracy,
  averageMastery,
  speedScore,
  balanceScore,
}: ExamReadinessCardProps) {
  return (
    <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="text-sm tracking-[0.35em] text-cyan-300">
            EXAM READINESS
          </div>

          <h2 className="mt-3 text-3xl font-bold">N4 Readiness Score</h2>

          <p className="mt-2 max-w-3xl text-slate-400">
            Chỉ số này tổng hợp mock accuracy, mastery, tốc độ trả lời và độ
            cân bằng giữa các section.
          </p>
        </div>

        <div
          className={`rounded-2xl border px-5 py-4 text-center ${getPassChanceStyle(
            passChance
          )}`}
        >
          <div className="text-xs opacity-80">Pass Chance</div>
          <div className="mt-1 text-2xl font-bold">{passChance}</div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-5">
          <div className="text-xs text-cyan-100/70">N4 Readiness</div>
          <div className="mt-2 text-4xl font-bold text-cyan-100">
            {readiness}%
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
          <div className="text-xs text-slate-400">Estimated Score</div>
          <div className="mt-2 text-4xl font-bold">
            {estimatedScore}
            <span className="text-xl text-slate-400">/180</span>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
          <div className="text-xs text-slate-400">Pass Chance</div>
          <div className="mt-2 text-4xl font-bold">{passChance}</div>
        </div>
      </div>

      <div className="mt-5 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="font-bold text-cyan-100">Readiness Breakdown</h3>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <BreakdownItem
            label="Mock Accuracy"
            value={mockAccuracy}
            weight="50%"
          />

          <BreakdownItem
            label="Average Mastery"
            value={averageMastery}
            weight="25%"
          />

          <BreakdownItem label="Speed Score" value={speedScore} weight="15%" />

          <BreakdownItem
            label="Section Balance"
            value={balanceScore}
            weight="10%"
          />
        </div>
      </div>

      <div className="mt-5 rounded-3xl border border-cyan-300/10 bg-cyan-300/5 p-5">
        <h3 className="font-bold text-cyan-100">Gợi ý ôn tiếp</h3>

        <p className="mt-2 text-sm text-slate-300">
          {getReadinessMessage(readiness, passChance)}
        </p>
      </div>
    </section>
  );
}

function BreakdownItem({
  label,
  value,
  weight,
}: {
  label: string;
  value: number;
  weight: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs text-slate-400">{label}</div>

        <div className="rounded-full bg-white/[0.06] px-2 py-1 text-[10px] text-slate-400">
          {weight}
        </div>
      </div>

      <div className="mt-2 text-2xl font-bold">{value}%</div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-cyan-300"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}