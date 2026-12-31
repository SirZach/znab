import type { HouseholdSplitOutputs } from "@/trpc";
import { Money } from "@zsuite/ui/react";
import { cn } from "@/lib/utils";

export type MonthSplit = Extract<HouseholdSplitOutputs["month"], { configured: true }>;

/**
 * Each budget's income and master budgets for the month, then what each has to
 * save for both to end up with the same left over. The lines for `budgetId`, the
 * budget being worked on, stand out.
 */
export function SplitTable({ split, budgetId }: { split: MonthSplit; budgetId: number }) {
  const { primary, partner } = split;
  const summary: [label: string, amount: number, budgetId?: number][] = [
    ["Amount Left Over", split.leftOver],
    [`Saving (${split.savingsPercent}%)`, split.saving],
    [`${primary.name} to Savings`, split.primarySaving, primary.budgetId],
    [`${partner.name} to Savings`, split.partnerSaving, partner.budgetId],
    [`${primary.name} After Saving`, split.primaryLeftOver, primary.budgetId],
    [`${partner.name} After Saving`, split.partnerLeftOver, partner.budgetId],
  ];

  return (
    <div className="space-y-4">
      {/* Smaller, flush with the panel's edges and with names free to wrap, so
          two columns of five figure amounts fit beside the grid. */}
      <table
        data-slot="zs-table"
        className="text-xs [&_:is(td,th):first-child]:pl-0 [&_:is(td,th):last-child]:pr-0"
      >
        <thead>
          <tr>
            <th />
            <th data-numeric="">Income</th>
            <th data-numeric="">Master Budgets</th>
          </tr>
        </thead>
        <tbody>
          {[primary, partner].map((p) => (
            <tr key={p.budgetId}>
              <td className="whitespace-normal">{p.name}</td>
              <td data-numeric="">
                <Money value={p.income} currency="USD" locale="en-US" />
              </td>
              <td data-numeric="">
                <Money value={p.master} currency="USD" locale="en-US" />
              </td>
            </tr>
          ))}
          <tr className="font-semibold">
            <td>Total</td>
            <td data-numeric="">
              <Money value={split.incomeTotal} currency="USD" locale="en-US" />
            </td>
            <td data-numeric="">
              <Money value={split.masterTotal} currency="USD" locale="en-US" />
            </td>
          </tr>
        </tbody>
      </table>

      <dl className="space-y-1 text-sm">
        {summary.map(([label, amount, owner]) => (
          <div
            key={label}
            className={cn(
              "flex justify-between gap-2",
              owner === budgetId ? "font-bold" : "font-medium"
            )}
          >
            <dt className={cn(owner !== budgetId && "font-normal text-muted-foreground")}>
              {label}
            </dt>
            <dd>
              <Money value={amount} currency="USD" locale="en-US" />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
