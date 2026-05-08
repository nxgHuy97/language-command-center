"use client";

import { useCallback, useEffect, useState } from "react";
import type { StudyItem } from "@/types/study";
import { AdminAuthGuard } from "@/components/admin/AdminAuthGuard";
import { AdminQuestionList } from "@/components/admin/AdminQuestionList";
import { ImportExportPanel } from "@/components/admin/ImportExportPanel";
import { CsvImportExportPanel } from "@/components/admin/CsvImportExportPanel";
import { getStudyItemsSafe } from "@/lib/study-items-service";

function AdminPageContent() {
  const [items, setItems] = useState<StudyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");

    const result = await getStudyItemsSafe();

    setItems(result.items);
    setError(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  return (
    <div className="space-y-6">
      <AdminQuestionList
        items={items}
        loading={loading}
        error={error}
        onRefresh={loadItems}
      />

      <ImportExportPanel items={items} onImportComplete={loadItems} />

      <CsvImportExportPanel items={items} onImportComplete={loadItems} />
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminAuthGuard>
      {() => <AdminPageContent />}
    </AdminAuthGuard>
  );
}