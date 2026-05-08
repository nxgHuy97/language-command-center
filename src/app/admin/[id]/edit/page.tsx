"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminAuthGuard } from "@/components/admin/AdminAuthGuard";
import { QuestionForm } from "@/components/admin/QuestionForm";
import {
  getStudyItemById,
  updateStudyItem,
  type StudyItemInput,
} from "@/lib/study-items-service";
import type { StudyItem } from "@/types/study";

function getParamId(param: string | string[] | undefined) {
  if (Array.isArray(param)) {
    return param[0] ?? "";
  }

  return param ?? "";
}

function studyItemToInput(item: StudyItem): StudyItemInput {
  return {
    id: item.id,
    level: item.level,
    type: item.type,
    section: item.section,
    title: item.title,
    prompt: item.prompt,
    jp: item.jp,
    reading: item.reading,
    meaning: item.meaning,
    choices: item.choices,
    correctAnswer: item.correctAnswer,
    explanation: item.explanation,
    mistakeType: item.mistakeType,
    tags: item.tags,
    replayGroupId: item.replayGroupId,
    replayLevel: item.replayLevel,
    duelGroupId: item.duelGroupId,
    confusionPair: item.confusionPair,
    examSection: item.examSection,
    examSkill: item.examSkill,
    mockWeight: item.mockWeight ?? 1,
    isActive: true,
  };
}

function EditQuestionPageContent() {
  const router = useRouter();
  const params = useParams();

  const itemId = useMemo(
    () => decodeURIComponent(getParamId(params.id)),
    [params.id]
  );

  const [item, setItem] = useState<StudyItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const loadItem = useCallback(async () => {
    if (!itemId) {
      setLoadError("Không tìm thấy ID câu hỏi.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError("");

    try {
      const result = await getStudyItemById(itemId);

      if (!result) {
        setLoadError(`Không tìm thấy câu hỏi: ${itemId}`);
        setItem(null);
        return;
      }

      setItem(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không tải được câu hỏi.";

      setLoadError(message);
      setItem(null);
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    void loadItem();
  }, [loadItem]);

  async function handleSubmit(input: StudyItemInput) {
    setSubmitting(true);
    setSubmitError("");

    try {
      await updateStudyItem(itemId, input);
      router.push("/admin");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không lưu được câu hỏi.";

      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 px-6 py-5 text-cyan-100">
        Đang tải câu hỏi...
      </div>
    );
  }

  if (loadError || !item) {
    return (
      <section className="rounded-3xl border border-red-300/15 bg-red-300/10 p-6 text-red-100">
        <h1 className="text-2xl font-bold">Không mở được câu hỏi</h1>

        <p className="mt-3 text-sm">{loadError}</p>

        <a
          href="/admin"
          className="mt-5 inline-flex rounded-2xl border border-red-300/20 px-5 py-3 font-bold text-red-100 transition hover:bg-red-300/10"
        >
          Về Admin
        </a>
      </section>
    );
  }

  return (
    <QuestionForm
      mode="edit"
      initialValue={studyItemToInput(item)}
      submitting={submitting}
      submitError={submitError}
      onSubmit={handleSubmit}
    />
  );
}

export default function EditQuestionPage() {
  return (
    <AdminAuthGuard>
      {() => <EditQuestionPageContent />}
    </AdminAuthGuard>
  );
}