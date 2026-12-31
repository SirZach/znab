import { lazyRouteComponent } from "@tanstack/react-router";
import { ArrowLeftRight, BarChart2, CalendarDays, Landmark, Scale, Store, TrendingUp } from "lucide-react";

/**
 * Every report, in launcher order: the one list both the launcher and the
 * report route read. Each component is fetched the first time it is opened, so
 * the chart libraries stay out of the startup download. The router's own lazy
 * wrapper also reloads the page once when a deploy has replaced the file.
 */
export const REPORTS = [
  {
    id: "spending",
    label: "Spending by Category",
    description: "See where your money goes each month",
    icon: BarChart2,
    component: lazyRouteComponent(() => import("@/components/reports/spending-by-category-report"), "SpendingByCategoryReport"),
  },
  {
    id: "spending-by-payee",
    label: "Spending by Payee",
    description: "See who your money goes to",
    icon: Store,
    component: lazyRouteComponent(() => import("@/components/reports/spending-by-payee-report"), "SpendingByPayeeReport"),
  },
  {
    id: "average-spending",
    label: "Average Monthly Spending",
    description: "See what a typical month costs in each category",
    icon: Scale,
    component: lazyRouteComponent(() => import("@/components/reports/average-spending-report"), "AverageSpendingReport"),
  },
  {
    id: "spending-comparison",
    label: "Month over Month",
    description: "Compare a month or year of spending with the one before",
    icon: ArrowLeftRight,
    component: lazyRouteComponent(() => import("@/components/reports/spending-comparison-report"), "SpendingComparisonReport"),
  },
  {
    id: "spending-calendar",
    label: "Spending Calendar",
    description: "See each day of a year's spending at a glance",
    icon: CalendarDays,
    component: lazyRouteComponent(() => import("@/components/reports/spending-calendar-report"), "SpendingCalendarReport"),
  },
  {
    id: "income-vs-expenses",
    label: "Income vs. Expenses",
    description: "Compare income and outflow over time",
    icon: TrendingUp,
    component: lazyRouteComponent(() => import("@/components/reports/income-vs-expense-report"), "IncomeVsExpenseReport"),
  },
  {
    id: "net-worth",
    label: "Net Worth",
    description: "Track your net worth across all accounts",
    icon: Landmark,
    component: lazyRouteComponent(() => import("@/components/reports/net-worth-report"), "NetWorthReport"),
  },
] as const;

export const findReport = (id: string) => REPORTS.find((report) => report.id === id);
