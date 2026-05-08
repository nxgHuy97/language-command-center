"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminAuthGuard } from "@/components/admin/AdminAuthGuard";
import { QuestionForm } from "@/components/admin/QuestionForm";
import {
  createStudyItem,
  type StudyItemInput,
} from "@/lib/study-items-service";

function NewQuestionPageContent() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  async function handleSubmit(input: StudyItemInput) {
    setSubmitting(true);
    setSubmitError("");

    try {
      await createStudyItem(input);
      router.push("/admin");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không tạo được câu hỏi.";

      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <QuestionForm
      mode="create"
      submitting={submitting}
      submitError={submitError}
      onSubmit={handleSubmit}
    />
  );
}

export default function NewQuestionPage() {
  return (
    <AdminAuthGuard>
      {() => <NewQuestionPageContent />}
    </AdminAuthGuard>
  );
}