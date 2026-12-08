import { Link, useNavigate } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { trpc } from "@/trpc";
import { formatCurrency } from "@/lib/utils";
import {
  CHART_COLORS,
  chartAxisProps,
  chartGridProps,
  chartTooltipStyle,
  formatCompactCurrency,
  formatMonthTick,
} from "@/lib/chart";
import { NOTHING_SELECTED, useReportFilters } from "@/hooks/useReportFilters";
import { Money } from "@zsuite/ui/react";
import { ReportFilters } from "@/components/reports/report-filters";
import { ReportLayout } from "@/components/reports/report-layout";
import { SummaryStat } from "@/components/reports/summary-stat";

/** As in Spending by Category: the chart takes the largest, the table takes all. */
const CHARTED = 15;

/**
 * What a typical month costs in each category: its spending over the complete
 * months of the timeframe, divided by how many there were. A category opens
 * its month by month spending in Spending by Category, under the same filters.
 */
export function AverageSpendingReport({ budgetId }: { budgetId: number }) {
  const filters = useReportFilters("last12");
  const { data, isLoading } = trpc.report.averageSpending.useQuery(
    { budgetId, ...filters.query },
    { enabled: !filters.nothingSelected }
  );

  const navigate = useNavigate();
  const spending = data?.spending ?? [];
  const charted = spending.slice(0, CHARTED);
  // The drill-in counts this month and the timeframe the way Spending by
  // Category does, so its total can differ from the complete months here.
  const drillTo = (categoryId: number) => ({
    to: "/budgets/$budgetId/reports/$reportId" as const,
    params: { budgetId: String(budgetId), reportId: "spending" },
    search: {
      timeframe: filters.timeframe,
      accounts: filters.accountIds,
      categories: filters.categoryIds,
      category: categoryId,
    },
  });

  return (
    <ReportLayout
      title="Average Monthly Spending"
      filters={<ReportFilters budgetId={budgetId} filters={filters} accounts="budget" categories />}
      stats={
        <>
          <SummaryStat label="Typical month" value={formatCurrency(data?.average ?? 0)} />
          <SummaryStat
            label="Months averaged"
            value={
              data?.firstMonth
                ? `${data.months} since ${formatMonthTick(data.firstMonth)}`
                : (data?.months ?? 0)
            }
          />
          <SummaryStat label="Categories" value={spending.length} />
        </>
      }
      isLoading={isLoading}
      isEmpty={spending.length === 0}
      emptyMessage={
        filters.nothingSelected
          ? NOTHING_SELECTED
          : data?.months === 0
            ? "No complete month in this timeframe yet."
            : "Nothing was spent in this timeframe."
      }
      messageClassName="h-60"
      footer={
        spending.length > 0 && (
          <table data-slot="zs-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Group</th>
                <th data-numeric="">Per month</th>
                <th data-numeric="">Total</th>
              </tr>
            </thead>
            <tbody>
              {spending.map((row) => (
                <tr key={row.categoryId}>
                  <td>
                    <Link {...drillTo(row.categoryId)} className="hover:underline">
                      {row.category}
                    </Link>
                  </td>
                  <td data-muted="">{row.group}</td>
                  <td data-numeric="">
                    <Money value={row.average} currency="USD" locale="en-US" />
                  </td>
                  <td data-numeric="" data-muted="">
                    <Money value={row.total} currency="USD" locale="en-US" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
    >
      <ResponsiveContainer width="100%" height={Math.max(240, charted.length * 30)}>
        <BarChart data={charted} layout="vertical" margin={{ top: 8, right: 24, bottom: 8, left: 8 }}>
          <CartesianGrid {...chartGridProps} horizontal={false} />
          <XAxis type="number" tickFormatter={formatCompactCurrency} {...chartAxisProps} />
          <YAxis type="category" dataKey="category" width={140} {...chartAxisProps} />
          <Tooltip
            cursor={false}
            formatter={(value) => [`${formatCurrency(Number(value))} / mo`, "Per month"]}
            contentStyle={chartTooltipStyle}
          />
          <Bar
            dataKey="average"
            name="Per month"
            fill={CHART_COLORS.blue}
            radius={[0, 4, 4, 0]}
            cursor="pointer"
            onClick={(bar: { payload?: { categoryId: number } }) => {
              if (bar.payload) navigate(drillTo(bar.payload.categoryId));
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </ReportLayout>
  );
}
