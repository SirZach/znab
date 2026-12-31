import { useState } from "react";
import { ChevronRight, Settings } from "lucide-react";
import type { HouseholdSplitOutputs } from "@/trpc";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/common/icon-button";
import { SplitSettings } from "@/components/balancing/split-settings";
import { SplitTable, type MonthSplit } from "@/components/balancing/split-table";
import { Button } from "@ui-sdk/react/button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import { Money } from "@zsuite/ui/react";

/**
 * The household split for the month being budgeted. Beside the grid on a wide
 * screen, always open. Narrower, it is one line over the grid with what
 * this budget has to save, and `open` shows the rest.
 */
export function HouseholdPanel({
  budgetId,
  settings,
  configured,
  split,
  error,
  open,
  onToggle,
  className,
}: {
  budgetId: number;
  settings: HouseholdSplitOutputs["settings"];
  configured: boolean;
  split: MonthSplit | undefined;
  error: string | null;
  open: boolean;
  onToggle: () => void;
  className?: string;
}) {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <section
      aria-label="Household balancing"
      className={cn("border-b border-border bg-card lg:border-l", className)}
    >
      <div className="flex items-center gap-2 px-3 py-2 md:px-4">
        <IconButton
          onClick={onToggle}
          aria-expanded={open}
          aria-label="Household balancing details"
          className="-ml-1 lg:hidden"
        >
          <ChevronRight size={16} className={cn("transition-transform", open && "rotate-90")} />
        </IconButton>
        <h3 className="flex-1 font-semibold">Household Balancing</h3>
        {split && (
          <span className="text-sm font-semibold lg:hidden">
            Save{" "}
            <Money
              value={
                split.primary.budgetId === budgetId ? split.primarySaving : split.partnerSaving
              }
              currency="USD"
              locale="en-US"
            />
          </span>
        )}
        <IconButton
          onClick={() => setShowSettings(true)}
          aria-label="Household balancing settings"
          title="Settings"
        >
          <Settings size={15} />
        </IconButton>
      </div>

      <div className={cn("px-3 pb-3 md:px-4 lg:block", !open && "hidden")}>
        {!configured && (
          <p className="text-sm text-muted-foreground">
            Choose two budgets in the settings to split what is left over each month.
          </p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        {split && <SplitTable split={split} budgetId={budgetId} />}
      </div>

      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogBackdrop />
        <DialogContent>
          <DialogTitle>Household balancing settings</DialogTitle>
          <SplitSettings
            // Remounting on a saved change starts the form from what was saved.
            key={`${settings.primaryBudgetId}-${settings.partnerBudgetId}-${settings.savingsPercent}`}
            settings={settings}
            prompt={!configured}
          />
          <div className="flex justify-end">
            <DialogClose render={<Button data-variant="ghost" />}>Done</DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
