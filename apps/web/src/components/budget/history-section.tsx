import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { trpc } from "@/trpc";
import { cn, formatCurrency } from "@/lib/utils";
import { SidePanelSection } from "@/components/common/side-panel-section";

/**
 * The last twelve months of spending in this category, one bar a month on a
 * shared scale. Shut until asked for, since twelve rows are more than
 * the panel has room for, and only read once it is open.
 */
export function HistorySection({
  budgetId,
  categoryId,
  month,
  defaultOpen = false,
}: {
  budgetId: number;
  categoryId: number;
  month: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const { data: history } = trpc.budget.categoryHistory.useQuery(
    { budgetId, categoryId, month, months: 12 },
    { enabled: open }
  );

  // never divide by zero on a category that has never moved
  const peak = Math.max(...(history ?? []).map((h) => h.spent), 1);

  return (
    <SidePanelSection
      bordered={false}
      title={
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="flex w-full items-center gap-1 uppercase tracking-wider hover:text-foreground transition-colors"
        >
          Spent in the last 12 months
          <ChevronRight size={13} className={cn("transition-transform", open && "rotate-90")} />
        </button>
      }
      className={cn(!open && "[&>h4]:mb-0")}
    >
      {open && !history && <p className="text-xs text-muted-foreground">Loading...</p>}
      {open && history && (
        <div className="space-y-1">
          {history.map((h) => (
            <div key={h.month} className="flex items-center gap-2">
              <span className="w-14 shrink-0 text-xs text-muted-foreground tabular-nums">
                {h.month}
              </span>
              <div className="flex-1 min-w-0 h-1.5 bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary/70"
                  style={{ width: `${(h.spent / peak) * 100}%` }}
                />
              </div>
              <span className="w-16 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                {formatCurrency(h.spent)}
              </span>
            </div>
          ))}
        </div>
      )}
    </SidePanelSection>
  );
}
