import { createFileRoute } from "@tanstack/react-router";
import { reportSearchSchema } from "@znab/shared";
import { Suspense } from "react";
import { CenteredMessage } from "@/components/common/centered-message";
import { findReport } from "@/lib/reports";

export const Route = createFileRoute("/budgets/$budgetId/reports/$reportId")({
  validateSearch: reportSearchSchema,
  component: ReportPage,
});

function ReportPage() {
  const { budgetId, reportId } = Route.useParams();
  const report = findReport(reportId);

  if (!report) {
    return (
      <div className="p-8">
        <p className="text-muted-foreground">Unknown report: {reportId}</p>
      </div>
    );
  }
  const Report = report.component;
  return (
    <Suspense fallback={<CenteredMessage className="h-full">Loading report…</CenteredMessage>}>
      <Report budgetId={Number(budgetId)} />
    </Suspense>
  );
}
