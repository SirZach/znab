import { trpc } from "@/trpc";

/**
 * The household split for one month, as seen from one budget. `settings` is
 * undefined when the split has no place beside this budget: it is set up
 * between two others, or there are not two budgets to split.
 */
export function useHouseholdSplit({ budgetId, month }: { budgetId: number; month: string }) {
  const { data: settings } = trpc.householdSplit.settings.useQuery();
  const { data: split, error } = trpc.householdSplit.month.useQuery({ month });

  const pair = [settings?.primaryBudgetId, settings?.partnerBudgetId];
  const configured = pair.every((id) => id != null);
  const applies = configured ? pair.includes(budgetId) : (settings?.budgets.length ?? 0) > 1;

  return {
    settings: applies ? settings : undefined,
    configured,
    split: split?.configured ? split : undefined,
    error: error?.message ?? null,
  };
}
