"use client";

import { useMemo, useState } from "react";
import type { StudyItem } from "@/types/study";
import { deactivateStudyItem } from "@/lib/study-items-service";

type AdminQuestionListProps = {
  items: StudyItem[];
  loading?: boolean;
  error?: string;
  onRefresh: () => void;
};

const LEVEL_OPTIONS = ["all", "N5", "N4", "N3", "N2", "N1"];

const SECTION_OPTIONS = [
  "all",
  "vocabulary",
  "kanji",
  "grammar",
  "particle",
  "reading",
  "listening",
];

function getUniqueMistakeTypes(items: StudyItem[]) {
  const mistakeTypes = new Set<string>();

  items.forEach((item) => {
    if (item.mistakeType) {
      mistakeTypes.add(item.mistakeType);
    }
  });

  return ["all", ...Array.from(mistakeTypes).sort()];
}

function includesText(value: string | undefined, keyword: string) {
  return value?.toLowerCase().includes(keyword.toLowerCase()) ?? false;
}

export function AdminQuestionList({
  items,
  loading = false,
  error = "",
  onRefresh,
}: AdminQuestionListProps) {
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [mistakeTypeFilter, setMistakeTypeFilter] = useState("all");
  const [deletingId, setDeletingId] = useState("");

  const mistakeTypeOptions = useMemo(
    () => getUniqueMistakeTypes(items),
    [items]
  );

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        keyword.length === 0 ||
        includesText(item.id, keyword) ||
        includesText(item.title, keyword) ||
        includesText(item.prompt, keyword) ||
        includesText(item.jp, keyword) ||
        includesText(item.reading, keyword) ||
        includesText(item.meaning, keyword) ||
        item.tags?.some((tag) => tag.toLowerCase().includes(keyword));

      const matchesLevel =
        levelFilter === "all" || item.level === levelFilter;

      const matchesSection =
        sectionFilter === "all" || item.section === sectionFilter;

      const matchesMistakeType =
        mistakeTypeFilter === "all" || item.mistakeType === mistakeTypeFilter;

      return (
        matchesSearch &&
        matchesLevel &&
        matchesSection &&
        matchesMistakeType
      );
    });
  }, [items, search, levelFilter, sectionFilter, mistakeTypeFilter]);

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      `Ẩn câu hỏi "${id}" khỏi question bank? Câu hỏi sẽ không bị xóa thật, chỉ chuyển is_active = false.`
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {
      await deactivateStudyItem(id);
      onRefresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không ẩn được câu hỏi.";

      alert(message);
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-sm tracking-[0.35em] text-cyan-300">
              ADMIN
            </div>

            <h1 className="mt-3 text-4xl font-bold">Admin Question Bank</h1>

            <p className="mt-3 max-w-3xl text-slate-400">
              Quản lý câu hỏi JLPT trong Supabase. Bạn có thể tìm kiếm, lọc,
              thêm mới, sửa hoặc ẩn câu hỏi mà không cần chỉnh file code.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="/admin/new"
              className="rounded-2xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-200"
            >
              Add Question
            </a>

            <button
              onClick={onRefresh}
              disabled={loading}
              className="rounded-2xl border border-cyan-300/20 px-5 py-3 font-bold text-cyan-100 transition hover:bg-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Đang tải..." : "Refresh"}
            </button>

            <a
              href="/"
              className="rounded-2xl border border-white/10 px-5 py-3 font-bold text-slate-300 transition hover:bg-white/5"
            >
              Về Dashboard
            </a>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <AdminMetric label="Total Active Items" value={`${items.length}`} />
          <AdminMetric label="Filtered" value={`${filteredItems.length}`} />
          <AdminMetric
            label="Levels"
            value={`${new Set(items.map((item) => item.level)).size}`}
          />
          <AdminMetric
            label="Sections"
            value={`${new Set(items.map((item) => item.section)).size}`}
          />
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5">
        <div className="grid gap-4 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1fr]">
          <div>
            <label className="text-xs font-semibold text-slate-400">
              Search
            </label>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tìm theo id, prompt, title, tag..."
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40"
            />
          </div>

          <FilterSelect
            label="Level"
            value={levelFilter}
            options={LEVEL_OPTIONS}
            onChange={setLevelFilter}
          />

          <FilterSelect
            label="Section"
            value={sectionFilter}
            options={SECTION_OPTIONS}
            onChange={setSectionFilter}
          />

          <FilterSelect
            label="Mistake Type"
            value={mistakeTypeFilter}
            options={mistakeTypeOptions}
            onChange={setMistakeTypeFilter}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-3xl border border-red-300/15 bg-red-300/10 px-5 py-4 text-red-100">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80">
        <div className="hidden grid-cols-[1.1fr_0.45fr_0.7fr_0.7fr_2fr_1.2fr_0.8fr] gap-4 border-b border-white/10 bg-white/[0.04] px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-400 xl:grid">
          <div>ID</div>
          <div>Level</div>
          <div>Section</div>
          <div>Type</div>
          <div>Prompt</div>
          <div>Tags</div>
          <div>Actions</div>
        </div>

        {loading ? (
          <div className="px-5 py-10 text-center text-slate-400">
            Đang tải question bank từ Supabase...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="px-5 py-10 text-center text-slate-400">
            Không tìm thấy câu hỏi nào.
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="grid gap-4 px-5 py-5 xl:grid-cols-[1.1fr_0.45fr_0.7fr_0.7fr_2fr_1.2fr_0.8fr] xl:items-center"
              >
                <div>
                  <div className="text-xs text-slate-500 xl:hidden">ID</div>
                  <div className="break-all font-mono text-sm text-cyan-100">
                    {item.id}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500 xl:hidden">Level</div>
                  <Badge>{item.level}</Badge>
                </div>

                <div>
                  <div className="text-xs text-slate-500 xl:hidden">
                    Section
                  </div>
                  <Badge>{item.section}</Badge>
                </div>

                <div>
                  <div className="text-xs text-slate-500 xl:hidden">Type</div>
                  <Badge>{item.type}</Badge>
                </div>

                <div>
                  <div className="text-xs text-slate-500 xl:hidden">
                    Prompt
                  </div>
                  <div className="line-clamp-3 text-sm text-slate-200">
                    {item.prompt}
                  </div>

                  {item.correctAnswer && (
                    <div className="mt-2 text-xs text-slate-500">
                      Đáp án:{" "}
                      <span className="font-semibold text-cyan-100">
                        {item.correctAnswer}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-xs text-slate-500 xl:hidden">Tags</div>
                  <div className="flex flex-wrap gap-2">
                    {item.tags?.length > 0 ? (
                      item.tags.slice(0, 4).map((tag) => (
                        <span
                          key={`${item.id}-${tag}`}
                          className="rounded-full bg-white/[0.06] px-2 py-1 text-xs text-slate-300"
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">No tags</span>
                    )}

                    {item.tags?.length > 4 && (
                      <span className="rounded-full bg-white/[0.06] px-2 py-1 text-xs text-slate-400">
                        +{item.tags.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500 xl:hidden">
                    Actions
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`/admin/${encodeURIComponent(item.id)}/edit`}
                      className="rounded-xl border border-cyan-300/20 px-3 py-2 text-sm font-bold text-cyan-100 transition hover:bg-cyan-300/10"
                    >
                      Edit
                    </a>

                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      className="rounded-xl border border-red-300/20 px-3 py-2 text-sm font-bold text-red-200 transition hover:bg-red-300/10 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingId === item.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function AdminMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-400">{label}</label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/40"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option === "all" ? "All" : option}
          </option>
        ))}
      </select>
    </div>
  );
}

function Badge({ children }: { children: string }) {
  return (
    <span className="inline-flex rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-bold text-slate-200">
      {children}
    </span>
  );
}