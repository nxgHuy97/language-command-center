const features = [
  {
    title: "Diagnostic Test",
    description:
      "Kiểm tra nhanh năng lực JLPT N4 ban đầu để biết người học đang mạnh/yếu phần nào.",
  },
  {
    title: "Error Map",
    description:
      "Gom lỗi sai theo nhóm như vocabulary, grammar, particle, reading và listening.",
  },
  {
    title: "Mistake Replay",
    description:
      "Cho người học làm lại câu sai để sửa lỗi thay vì chỉ xem đáp án.",
  },
  {
    title: "SRS Daily Mission",
    description:
      "Tạo nhiệm vụ ôn tập hằng ngày dựa trên mastery score và lịch review.",
  },
  {
    title: "Mini Mock Test",
    description:
      "Thi thử nhanh theo cấu trúc JLPT N4 với vocabulary, kanji, grammar, reading và listening.",
  },
  {
    title: "Exam Readiness Score",
    description:
      "Tính N4 Readiness, Estimated Score và Pass Chance để đánh giá khả năng sẵn sàng đi thi.",
  },
  {
    title: "Admin Question Bank",
    description:
      "Quản lý câu hỏi trực tiếp trên web, không cần sửa code mỗi lần thêm câu mới.",
  },
  {
    title: "Import / Export JSON CSV",
    description:
      "Backup, restore và chỉnh question bank bằng JSON hoặc CSV để làm dữ liệu nhanh hơn.",
  },
];

const problems = [
  "Không biết mình yếu từ vựng, kanji, ngữ pháp, đọc hiểu hay nghe.",
  "Làm sai nhưng không biết lỗi thuộc nhóm nào.",
  "Ôn tập rời rạc, không có kế hoạch cá nhân hóa.",
  "Muốn thêm câu hỏi mới nhưng phải sửa code thủ công.",
];

const steps = [
  {
    step: "01",
    title: "Làm Diagnostic hoặc Mini Mock",
    description:
      "Người học bắt đầu bằng bài test ngắn để hệ thống thu dữ liệu đúng/sai và tốc độ trả lời.",
  },
  {
    step: "02",
    title: "Phân tích lỗi và mastery",
    description:
      "App phân tích mistake type, cập nhật mastery score và xác định phần cần ưu tiên ôn.",
  },
  {
    step: "03",
    title: "Nhận kế hoạch học tiếp",
    description:
      "Dashboard đề xuất daily mission, weakest section và kế hoạch repair sau bài test.",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.18),transparent_35%),radial-gradient(circle_at_top_right,rgba(216,180,254,0.16),transparent_30%)]" />

        <div className="relative mx-auto max-w-7xl px-6 py-8">
          <nav className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/70 px-5 py-4 shadow-2xl shadow-cyan-950/20 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.35em] text-cyan-300">
                JLPT Training System
              </div>
              <div className="mt-1 text-xl font-bold">
                Language Command Center
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="/"
                className="rounded-2xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-200"
              >
                Start Learning
              </a>

              <a
                href="/admin"
                className="rounded-2xl border border-cyan-300/20 px-5 py-3 font-bold text-cyan-100 transition hover:bg-cyan-300/10"
              >
                Admin Question Bank
              </a>
            </div>
          </nav>

          <div className="grid gap-10 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <div className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm font-bold text-cyan-100">
                Adaptive JLPT N4 Learning System
              </div>

              <h1 className="mt-6 max-w-4xl text-5xl font-black leading-tight tracking-tight md:text-7xl">
                JLPT N4 Adaptive Learning System
              </h1>

              <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
                Hệ thống học thích nghi giúp người Việt luyện thi JLPT N4 hiệu
                quả hơn bằng cách phân tích lỗi sai, tính mastery score, tạo kế
                hoạch ôn tập và đánh giá mức sẵn sàng đi thi.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="/"
                  className="rounded-2xl bg-cyan-300 px-6 py-4 font-bold text-slate-950 shadow-lg shadow-cyan-950/30 transition hover:bg-cyan-200"
                >
                  Start Learning
                </a>

                <a
                  href="/admin"
                  className="rounded-2xl border border-white/10 px-6 py-4 font-bold text-slate-200 transition hover:bg-white/5"
                >
                  Manage Question Bank
                </a>
              </div>
            </div>

            <div className="rounded-[2rem] border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/30">
              <div className="text-sm tracking-[0.35em] text-cyan-300">
                DEMO HIGHLIGHTS
              </div>

              <div className="mt-6 grid gap-4">
                <HeroMetric label="N4 Readiness" value="48% → 74%" />
                <HeroMetric label="Estimated Score" value="86 / 180" />
                <HeroMetric label="Pass Chance" value="Low / Medium / High" />
                <HeroMetric label="Question Bank" value="Supabase Database" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <div className="text-sm tracking-[0.35em] text-red-300">
              PROBLEM
            </div>

            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Người học thường không biết mình yếu phần nào
            </h2>

            <p className="mt-4 text-slate-400">
              Nhiều app luyện thi chỉ cho làm câu hỏi và xem đúng/sai. Nhưng
              người học cần biết lỗi sai thuộc nhóm nào và nên ôn gì tiếp theo.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {problems.map((problem) => (
              <div
                key={problem}
                className="rounded-3xl border border-red-300/15 bg-red-300/5 p-5"
              >
                <div className="text-lg font-bold text-red-100">Vấn đề</div>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  {problem}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="max-w-3xl">
            <div className="text-sm tracking-[0.35em] text-cyan-300">
              SOLUTION
            </div>

            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              App phân tích lỗi sai và tạo lộ trình ôn tập cá nhân hóa
            </h2>

            <p className="mt-4 text-slate-400">
              Hệ thống ghi lại từng câu trả lời, tốc độ phản hồi, nhóm lỗi sai
              và mastery score. Từ đó app tạo daily mission, mini mock report và
              exam readiness score để người học biết nên cải thiện ở đâu.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-white/10 bg-slate-950/60 p-6"
              >
                <div className="text-4xl font-black text-cyan-300">
                  {item.step}
                </div>

                <h3 className="mt-4 text-xl font-bold">{item.title}</h3>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-sm tracking-[0.35em] text-purple-300">
              CORE FEATURES
            </div>

            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Đủ chức năng để demo một sản phẩm luyện thi thật
            </h2>
          </div>

          <a
            href="/"
            className="rounded-2xl border border-purple-300/20 px-5 py-3 text-center font-bold text-purple-100 transition hover:bg-purple-300/10"
          >
            Try the App
          </a>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 transition hover:border-cyan-300/30 hover:bg-slate-900"
            >
              <h3 className="text-lg font-bold text-cyan-100">
                {feature.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16">
        <div className="rounded-[2rem] border border-cyan-300/15 bg-cyan-300/10 p-8 md:p-10">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="text-sm tracking-[0.35em] text-cyan-200">
                READY TO DEMO
              </div>

              <h2 className="mt-3 text-3xl font-bold">
                Bắt đầu học hoặc mở Admin Question Bank
              </h2>

              <p className="mt-3 max-w-3xl text-slate-300">
                Landing page này giúp giảng viên hoặc người test hiểu app trong
                khoảng 30 giây trước khi vào hệ thống chính.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
              <a
                href="/"
                className="rounded-2xl bg-cyan-300 px-6 py-4 text-center font-bold text-slate-950 transition hover:bg-cyan-200"
              >
                Start Learning
              </a>

              <a
                href="/admin"
                className="rounded-2xl border border-cyan-300/20 px-6 py-4 text-center font-bold text-cyan-100 transition hover:bg-cyan-300/10"
              >
                Admin Question Bank
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function HeroMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-2 text-2xl font-black text-white">{value}</div>
    </div>
  );
}