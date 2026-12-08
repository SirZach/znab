/**
 * What every report chart shares: the series colors (the @zsuite/ui chart
 * tokens), the axis, grid and tooltip styling, and the tick
 * formatters.
 */

export const CHART_COLORS = {
  orange: "var(--zs-chart-1)",
  blue: "var(--zs-chart-2)",
  green: "var(--zs-chart-3)",
  purple: "var(--zs-chart-4)",
  /** The net line drawn over the bars or areas. */
  line: "var(--ui-foreground)",
} as const;

/** Spread onto `CartesianGrid`, with `vertical` or `horizontal` turned off. */
export const chartGridProps = { strokeDasharray: "3 3", stroke: "var(--ui-border)" } as const;

/** Spread onto `XAxis` and `YAxis`. */
export const chartAxisProps = {
  tick: { fontSize: 12, fill: "var(--ui-muted-foreground)" },
  stroke: "var(--ui-border)",
} as const;

/** The `contentStyle` of a `Tooltip`. */
export const chartTooltipStyle = {
  background: "var(--zs-surface-raised)",
  border: "1px solid var(--ui-border)",
  borderRadius: 0,
  fontSize: 12,
} as const;

/**
 * The least squares straight line through evenly spaced values, as the value
 * it puts at each one: a trend line to draw over bars.
 */
export function linearTrend(values: number[]): number[] {
  const n = values.length;
  if (n < 2) return [...values];
  const meanX = (n - 1) / 2;
  const meanY = values.reduce((sum, y) => sum + y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  values.forEach((y, x) => {
    sxy += (x - meanX) * (y - meanY);
    sxx += (x - meanX) ** 2;
  });
  const slope = sxy / sxx;
  return values.map((_, x) => meanY + slope * (x - meanX));
}

/** A dollar amount short enough for a chart axis: "$1.2K". */
export function formatCompactCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** "YYYY-MM" -> "MMM 'YY", for a chart axis. */
export function formatMonthTick(month: string): string {
  const [year = "", m = ""] = month.split("-");
  const label = new Date(Number(year), Number(m) - 1, 1).toLocaleString("en-US", {
    month: "short",
  });
  return `${label} '${year.slice(2)}`;
}
