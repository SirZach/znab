/**
 * Budget shell layout: the zsuite AppShell around an <Outlet />.
 * All routes under /budgets/$budgetId/* share this layout.
 */
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { AppShell } from "@zsuite/ui/react";
import { ChevronLeft } from "lucide-react";
import { useBudgetLayout } from "@/hooks/useBudgetLayout";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSidebarCollapsed } from "@/hooks/useSidebarCollapsed";
import { requireUser } from "@/lib/require-user";
import { BudgetNav, BudgetSidebarFooter } from "@/components/layout/budget-sidebar";
import { AppLoader } from "@/components/layout/app-loader";

export const Route = createFileRoute("/budgets/$budgetId")({
  beforeLoad: requireUser,
  component: BudgetLayout,
});

function BudgetLayout() {
  const { budgetId } = Route.useParams();
  const { budget, isLoading, onBudgetAccounts, trackingAccounts, closedAccounts, handleSignOut } =
    useBudgetLayout({ budgetId: Number(budgetId) });
  // A phone has room for the budget and the reports only; the rest wants a desktop.
  const isMobile = useIsMobile();
  // The icon rail, chosen per device; a tablet starts there.
  const { collapsed, onCollapsedChange } = useSidebarCollapsed();

  return (
    <>
      {/* Covers the empty shell on a refresh until the sidebar has its data.
          An overlay, so the page's own queries still start in parallel. */}
      {isLoading && <AppLoader />}
      <AppShell
        app="znab"
        collapsed={collapsed}
        onCollapsedChange={onCollapsedChange}
        header={
          <div className="flex items-center gap-1">
            {/* Back to the budget picker, one step short of Switch user */}
            <Link
              to="/budgets"
              aria-label="All budgets"
              title="All budgets"
              className="flex size-6 shrink-0 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ChevronLeft className="size-4" />
            </Link>
            <span className="truncate font-semibold">{budget?.name ?? "Budget"}</span>
          </div>
        }
        nav={
          <BudgetNav
            budgetId={budgetId}
            isMobile={isMobile}
            onBudgetAccounts={onBudgetAccounts}
            trackingAccounts={trackingAccounts}
            closedAccounts={closedAccounts}
          />
        }
        footer={
          <BudgetSidebarFooter budgetId={budgetId} isMobile={isMobile} onSignOut={handleSignOut} />
        }
      >
        {/* A column the height of the shell's main, so a page can fill it with
            flex-1 and scroll its own table under a sticky header. A taller page
            overflows it and main scrolls instead. */}
        <div className="flex h-full flex-col">
          <Outlet />
        </div>
      </AppShell>
    </>
  );
}
