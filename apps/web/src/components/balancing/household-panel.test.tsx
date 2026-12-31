import { describe, expect, test } from "bun:test";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderRoute } from "../../../test/router";
import type { Fixtures } from "../../../test/trpc";

const settings = {
  primaryBudgetId: 1 as number | null,
  partnerBudgetId: 2 as number | null,
  savingsPercent: 40,
  budgets: [
    { id: 1, name: "Alex", groups: [] },
    { id: 2, name: "Sam", groups: [] },
    { id: 3, name: "Trip", groups: [] },
  ],
};

const split = {
  configured: true,
  primary: { budgetId: 1, name: "Alex", income: 5000, master: 3000 },
  partner: { budgetId: 2, name: "Sam", income: 2000, master: 1500 },
  savingsPercent: 40,
  incomeTotal: 7000,
  masterTotal: 4500,
  leftOver: 2500,
  saving: 1000,
  primarySaving: 900.5,
  partnerSaving: 99.5,
  primaryLeftOver: 750,
  partnerLeftOver: 750,
};

const rent = {
  id: 10,
  name: "Rent",
  groupId: 1,
  sortOrder: 1,
  deletedAt: null,
  budgeted: 100,
  activity: 0,
  available: 100,
  overspendKind: null,
  confined: false,
  goal: null,
};

const openBudget = (budgetId: number, overrides: Fixtures = {}) =>
  renderRoute(`/budgets/${budgetId}?month=01%2F2026`, {
    fixtures: {
      "budget.list": settings.budgets,
      "budget.get": settings.budgets[0],
      "account.list": [],
      "budget.monthBudget": {
        summary: {
          notBudgeted: 0,
          overspentPrev: 0,
          income: 0,
          budgeted: 0,
          budgetedFuture: 0,
          availableToBudget: 0,
        },
        groups: [{ id: 1, name: "Bills", isSystem: false, deletedAt: null, categories: [rent] }],
        hidden: [],
      },
      "budget.quickBudget": null,
      "budget.categoryHistory": [],
      "householdSplit.settings": settings,
      "householdSplit.month": split,
      ...overrides,
    },
  });

const findPanel = async () =>
  within(await screen.findByRole("region", { name: "Household balancing" }));

describe("household split beside the budget", () => {
  test("asks for the month being budgeted, and follows it", async () => {
    const { inputsTo } = await openBudget(1);
    await findPanel();
    expect(inputsTo("householdSplit.month")).toEqual([{ month: "2026-01-01" }]);

    const next = (await screen.findByText("January 2026")).nextElementSibling!;
    await userEvent.click(next);
    await waitFor(() =>
      expect(inputsTo("householdSplit.month")).toContainEqual({ month: "2026-02-01" })
    );
  });

  test.each([
    [1, "$900.50"],
    [2, "$99.50"],
  ])("budget %i leads with what it has to save", async (budgetId, amount) => {
    await openBudget(budgetId);
    const panel = await findPanel();
    // Once in the narrow screen's line, once in the breakdown.
    await waitFor(() => expect(panel.getAllByText(amount)).toHaveLength(2));
  });

  test("shows what each budget has after saving", async () => {
    await openBudget(1);
    const panel = await findPanel();
    for (const label of ["Alex After Saving", "Sam After Saving"]) {
      const line = (await panel.findByText(label)).parentElement!;
      expect(within(line).getByText("$750.00")).toBeTruthy();
    }
  });

  test("stays up while a category is selected", async () => {
    await openBudget(1);
    await findPanel();
    await userEvent.click(within(screen.getAllByRole("table").at(-1)!).getByText("Rent"));
    expect(await screen.findByText("Quick Budget")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Household balancing" })).toBeTruthy();
  });

  test("budgeting refreshes the split", async () => {
    const { inputsTo } = await openBudget(1);
    await findPanel();
    await userEvent.click(screen.getByRole("textbox", { name: "Budgeted amount" }));
    await userEvent.keyboard("75{Enter}");
    await waitFor(() => expect(inputsTo("householdSplit.month")).toHaveLength(2));
  });

  test("is left off a budget outside the split", async () => {
    await openBudget(3);
    await screen.findByText("Rent");
    expect(screen.queryByRole("region", { name: "Household balancing" })).toBeNull();
  });

  test("before it is set up, offers the settings", async () => {
    await openBudget(1, {
      "householdSplit.settings": { ...settings, primaryBudgetId: null, partnerBudgetId: null },
      "householdSplit.month": { configured: false },
    });
    const panel = await findPanel();
    expect(panel.getByText(/Choose two budgets/)).toBeTruthy();
    await userEvent.click(panel.getByRole("button", { name: "Household balancing settings" }));
    expect(within(await screen.findByRole("dialog")).getByLabelText("Savings percent")).toBeTruthy();
  });

  test("a split that cannot be loaded says why", async () => {
    await openBudget(1, {
      "householdSplit.month": () => {
        throw new Error("Budget not found");
      },
    });
    expect(await (await findPanel()).findByText("Budget not found")).toBeTruthy();
  });
});
