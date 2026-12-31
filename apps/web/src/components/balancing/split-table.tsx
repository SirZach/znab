import type { HouseholdSplitOutputs } from "@/trpc";
import { Money } from "@zsuite/ui/react";
import { cn } from "@/lib/utils";

export type MonthSplit = Extract<HouseholdSplitOutputs["month"], { configured: true }>;

/**
 * Each budget's income and master budgets for the month, then what is left to
 * split. The share belonging to `budgetId`, the budget being worked on, stands out.
 */
export function SplitTable({ split, budgetId }: { split: MonthSplit; budgetId: number }) {
  const summary: [label: string, amount: number, budgetId?: number][] = [
    ["Amount Left Over", split.leftOver],
    [`Saving (${split.savingsPercent}%)`, split.saving],
    [`${split.primary.name} Amount Left Over`, split.primaryLeftOver, split.primary.budgetId],
    [`${split.partner.name} Amount Left Over`, split.partnerLeftOver, split.partner.budgetId],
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
          {[split.primary, split.partner].map((p) => (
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
