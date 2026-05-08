import type { ErrorMapItem, ErrorSeverity } from "@/types/study";

type ErrorMapProps = {
  items: ErrorMapItem[];
};

export function ErrorMap({ items }: ErrorMapProps) {
  const topError = items[0];

  if (items.length === 0) {
    return (
      <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
        <div className="text-sm tracking-[0.25em] text-cyan-300">
          ERROR MAP
        </div>

        <h2 className="mt-2 text-2xl font-bold">Bản đồ lỗi sai</h2>

        <p className="mt-4 rounded-2xl border border-cyan-300/10 bg-cyan-300/5 px-4 py-3 text-cyan-100">
          Chưa phát hiện lỗi lớn trong session này. Bạn có thể tăng nhẹ độ khó
          hoặc làm thêm mini test.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="text-sm tracking-[0.25em] text-cyan-300">
            ERROR MAP
          </div>

          <h2 className="mt-2 text-2xl font-bold">Bản đồ lỗi sai</h2>

          <p className="mt-2 max-w-3xl text-slate-400">
            Hệ thống đang gom lỗi theo nhóm. Câu sai được tính là lỗi. Câu đúng
            nhưng chậm hơn 8 giây được tính là phản xạ chậm.
          </p>
        </div>

        <div className="rounded-3xl border border-red-300/10 bg-red-300/5 px-5 py-4">
          <div className="text-xs text-slate-400">Top Weakness</div>
          <div className="mt-1 text-lg font-bold text-red-100">
            {topError.label}
          </div>
          <div className="mt-1 text-sm text-slate-400">
            {topError.count} lỗi • {topError.percentage}%
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4">
        {items.map((item) => (
          <ErrorMapRow key={item.mistakeType} item={item} />
        ))}
      </div>
    </section>
  );
}

function ErrorMapRow({ item }: { item: ErrorMapItem }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-xl font-bold">{item.label}</h3>
            <SeverityBadge severity={item.severity} />
          </div>

          <div className="mt-2 text-sm text-slate-400">
            {item.count} lần mắc • {item.percentage}% tổng lỗi
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full ${getProgressColor(
                item.severity
              )}`}
              style={{ width: `${Math.max(item.percentage, 6)}%` }}
            />
          </div>
        </div>

        <div className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 lg:w-[340px]">
          <div className="text-xs text-slate-500">Gợi ý sửa lỗi</div>
          <div className="mt-1 text-sm text-slate-200">
            {getFixSuggestion(item)}
          </div>
        </div>
      </div>
    </div>
  );
}

function SeverityBadge({ severity }: { severity: ErrorSeverity }) {
  const className =
    severity === "high"
      ? "border-red-300/20 bg-red-300/10 text-red-200"
      : severity === "medium"
      ? "border-yellow-300/20 bg-yellow-300/10 text-yellow-200"
      : "border-cyan-300/20 bg-cyan-300/10 text-cyan-200";

  const label =
    severity === "high" ? "High" : severity === "medium" ? "Medium" : "Low";

  return (
    <span className={`rounded-full border px-3 py-1 text-xs ${className}`}>
      {label}
    </span>
  );
}

function getProgressColor(severity: ErrorSeverity) {
  if (severity === "high") {
    return "bg-red-300";
  }

  if (severity === "medium") {
    return "bg-yellow-300";
  }

  return "bg-cyan-300";
}

function getFixSuggestion(item: ErrorMapItem) {
  switch (item.mistakeType) {
    case "grammar_confusion":
      return "Luyện Grammar Duel: 〜そう vs 〜よう vs 〜らしい.";
    case "particle_error":
      return "Luyện Particle Battle: に / で / を / へ.";
    case "kanji_reading_error":
      return "Luyện Kanji Quick Recall, giới hạn 5 giây mỗi câu.";
    case "vocab_meaning_error":
      return "Ôn lại từ vựng bằng câu ví dụ, không học nghĩa rời rạc.";
    case "listening_error":
      return "Luyện câu ngắn có thời gian, địa điểm và hành động.";
    case "slow_recall":
      return "Luyện Speed Review để tăng phản xạ trả lời.";
    default:
      return "Làm lại các câu sai và luyện thêm câu tương tự.";
  }
}