import type { HouseholdSplitOutputs } from "@/trpc";
import { Money } from "@zsuite/ui/react";

export type MonthSplit = Extract<HouseholdSplitOutputs["month"], { configured: true }>;

/** Each budget's income and master budgets for the month, then what is left to split. */
export function SplitTable({ split }: { split: MonthSplit }) {
  const summary: [string, number][] = [
    ["Amount Left Over", split.leftOver],
    [`Saving (${split.savingsPercent}%)`, split.saving],
    [`${split.primary.name} Amount Left Over`, split.primaryLeftOver],
    [`${split.partner.name} Amount Left Over`, split.partnerLeftOver],
  ];

  return (
    <div className="space-y-4">
      <table data-slot="zs-table">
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
              <td>{p.name}</td>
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
        {summary.map(([label, amount]) => (
          <div key={label} className="flex justify-between">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">
              <Money value={amount} currency="USD" locale="en-US" />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
