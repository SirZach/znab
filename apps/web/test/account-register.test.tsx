import { describe, expect, spyOn, test } from "bun:test";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "@ui-sdk/react/toast";
import { formatDateISO } from "@/lib/utils";
import { renderRoute } from "./router";

// Checking is the register under test. Savings is on budget and Mortgage is
// not, which is the difference between a transfer that carries no category and
// one that does.
const accounts = [
  { id: 10, name: "Checking", onBudget: true, hidden: false, accountType: "checking", balance: 0 },
  { id: 11, name: "Savings", onBudget: true, hidden: false, accountType: "savings", balance: 0 },
  { id: 12, name: "Mortgage", onBudget: false, hidden: false, accountType: "mortgage", balance: 0 },
];

function row(over: Record<string, unknown>) {
  return {
    date: "2026-10-01",
    amount: "-12.00",
    payeeId: null,
    payee: null,
    categoryId: null,
    category: null,
    memo: null,
    flagColor: null,
    cleared: "Uncleared",
    isSplit: false,
    isTransfer: false,
    transferAccountId: null,
    transferTransactionId: null,
    counterpartCleared: null,
    runningBalance: 0,
    subTransactions: [],
    ...over,
  };
}

const transactions = [
  row({ id: 1, payeeId: 200, payee: { name: "Grocer" }, categoryId: 100, category: { name: "Food" } }),
  row({
    id: 2,
    amount: "-50.00",
    payeeId: 201,
    payee: { name: "Transfer : Savings" },
    isTransfer: true,
    transferAccountId: 11,
  }),
  row({
    id: 3,
    amount: "-900.00",
    payeeId: 202,
    payee: { name: "Transfer : Mortgage" },
    isTransfer: true,
    transferAccountId: 12,
  }),
];

const fixtures = {
  "budget.byId": { id: 1, name: "Household" },
  "account.list": accounts,
  "account.transactions": {
    transactions,
    balance: -962,
    clearedBalance: 0,
    unclearedBalance: -962,
    total: transactions.length,
    matches: transactions.length,
    counts: { all: 3, Unreconciled: 3, Reconciled: 0 },
    hasMore: false,
  },
  "category.list": [
    { id: 1, name: "Everyday", isSystem: false, categories: [{ id: 100, name: "Food" }] },
  ],
  "payee.list": [
    { id: 200, name: "Grocer", targetAccountId: null },
    { id: 201, name: "Transfer : Savings", targetAccountId: 11 },
    { id: 202, name: "Transfer : Mortgage", targetAccountId: 12 },
  ],
  "scheduledTransaction.upcoming": [],
};

/** Open the register, then the row whose payee is `payee`, for editing. */
async function openRow(payee: string) {
  const rendered = await renderRoute("/budgets/1/accounts/10", { fixtures });
  const user = userEvent.setup();
  const tr = (await screen.findByText(payee)).closest("tr")!;
  await user.click(tr);
  await within(tr).findByLabelText("Memo");
  return { ...rendered, user, tr };
}

describe("register filter", () => {
  test("opens on unreconciled rows", async () => {
    const { inputsTo } = await renderRoute("/budgets/1/accounts/10", { fixtures });

    await waitFor(() => expect(inputsTo("account.transactions").length).toBeGreaterThan(0));
    expect(inputsTo("account.transactions").at(-1)).toMatchObject({ cleared: "Unreconciled" });
  });

  test("keeps All when the URL asks for it", async () => {
    const { inputsTo } = await renderRoute("/budgets/1/accounts/10?cleared=all", { fixtures });

    await waitFor(() => expect(inputsTo("account.transactions").length).toBeGreaterThan(0));
    expect(inputsTo("account.transactions").at(-1)).toMatchObject({ cleared: "all" });
  });
});

describe("register row editing", () => {
  test("Outflow takes arithmetic, and Enter saves it as one signed amount", async () => {
    const { user, tr, inputsTo } = await openRow("Grocer");

    const outflow = within(tr).getByLabelText("Outflow");
    await user.clear(outflow);
    await user.type(outflow, "25+13{Enter}");

    await waitFor(() => expect(inputsTo("transaction.update")).toHaveLength(1));
    expect(inputsTo("transaction.update")[0]).toMatchObject({
      id: 1,
      amount: -38,
      date: "2026-10-01",
      payeeId: 200,
      categoryId: 100,
    });
  });

  test("a transfer between two on-budget accounts has no category to edit, and sends none", async () => {
    const { user, tr, inputsTo } = await openRow("Transfer : Savings");

    expect(within(tr).getByText("No category")).toBeTruthy();
    // The payee picker alone: the category has none.
    expect(within(tr).getAllByRole("combobox")).toHaveLength(1);

    await user.type(within(tr).getByLabelText("Memo"), "{Enter}");
    await waitFor(() => expect(inputsTo("transaction.update")).toHaveLength(1));
    const input = inputsTo("transaction.update")[0] as Record<string, unknown>;
    expect(input).toMatchObject({ id: 2, amount: -50, payeeId: 201 });
    expect("categoryId" in input).toBe(false);
  });

  test("a transfer out to an off-budget account keeps its category picker", async () => {
    const { tr } = await openRow("Transfer : Mortgage");

    expect(within(tr).queryByText("No category")).toBeNull();
    expect(within(tr).getAllByRole("combobox")).toHaveLength(2);
  });

  test("picking a transfer payee on an ordinary row takes its category away and sends the payee", async () => {
    const { user, tr, inputsTo } = await openRow("Grocer");

    // The payee picker comes before the category's.
    await user.click(within(tr).getAllByRole("combobox")[0]!);
    await user.click(await screen.findByRole("option", { name: "Transfer : Savings" }));
    await waitFor(() => expect(within(tr).getByText("No category")).toBeTruthy());

    await user.type(within(tr).getByLabelText("Memo"), "{Enter}");
    await waitFor(() => expect(inputsTo("transaction.update")).toHaveLength(1));
    const input = inputsTo("transaction.update")[0] as Record<string, unknown>;
    expect(input).toMatchObject({ id: 1, payeeId: 201 });
    expect("categoryId" in input).toBe(false);
  });
});

describe("a saved row flashes where it landed", () => {
  test("a new row, by the id the save returns, until its fade ends", async () => {
    await renderRoute("/budgets/1/accounts/10", {
      fixtures: { ...fixtures, "transaction.create": { id: 1 } },
    });
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Outflow"), "5{Enter}");

    const tr = screen.getByText("Grocer").closest("tr")!;
    await waitFor(() => expect(tr.hasAttribute("data-flash")).toBe(true));
    expect(document.querySelectorAll("tr[data-flash]")).toHaveLength(1);

    fireEvent.animationEnd(tr);
    expect(tr.hasAttribute("data-flash")).toBe(false);
  });

  test("an edited row", async () => {
    const { user, tr } = await openRow("Grocer");
    await user.type(within(tr).getByLabelText("Memo"), "{Enter}");
    await waitFor(() =>
      expect(screen.getByText("Grocer").closest("tr")!.hasAttribute("data-flash")).toBe(true)
    );
  });
});

describe("ticking rows off", () => {
  async function grocerCell(setClearedStatus: () => Promise<unknown>) {
    await renderRoute("/budgets/1/accounts/10", {
      fixtures: { ...fixtures, "transaction.setClearedStatus": setClearedStatus },
    });
    const tr = (await screen.findByText("Grocer")).closest("tr")!;
    return within(tr);
  }

  test("the C column shows the click before the save answers", async () => {
    // A save that never answers: whatever the icon shows came from the click.
    const row = await grocerCell(() => new Promise(() => {}));
    await userEvent.click(row.getByTitle("Uncleared"));
    expect(row.getByTitle("Cleared")).toBeTruthy();
  });

  test("a refused save puts the icon back and says it was not saved", async () => {
    const toastError = spyOn(toast, "error");
    const row = await grocerCell(() => Promise.reject(new Error("Account is closed")));
    await userEvent.click(row.getByTitle("Uncleared"));

    await waitFor(() => expect(row.getByTitle("Uncleared")).toBeTruthy());
    expect(toastError).toHaveBeenCalledWith(
      "Cleared status was not saved",
      expect.objectContaining({ description: "Account is closed" })
    );
    toastError.mockRestore();
  });
});

describe("reconciling", () => {
  // The API dates the cleared balance back to the statement over the whole
  // history, so the panel needs nothing from the loaded rows.
  const reconcileFixtures = {
    ...fixtures,
    "account.clearedBalanceAsOf": { clearedBalance: 250 },
    "account.reconcile": { reconciledCount: 0, adjustmentAmount: null },
  };

  async function openPanel(path = "/budgets/1/accounts/10") {
    const rendered = await renderRoute(path, { fixtures: reconcileFixtures });
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Reconcile" }));
    return { ...rendered, user, statement: screen.getByLabelText("Statement balance") };
  }

  test("the statement date takes the keyboard as the panel opens", async () => {
    const { user, inputsTo } = await openPanel();
    const dateField = screen.getByLabelText("Statement date");

    expect(document.activeElement).toBe(dateField);
    // Selected, so typing replaces today's date rather than adding to it.
    await user.keyboard("1/15/2026");
    expect((dateField as HTMLInputElement).value).toBe("1/15/2026");
    await waitFor(() =>
      expect(inputsTo("account.clearedBalanceAsOf").at(-1)).toMatchObject({ date: "2026-01-15" })
    );
  });

  test("the difference is not yet known until a statement balance is typed", async () => {
    const { user, statement } = await openPanel();
    const difference = () => screen.getByText("Difference").nextElementSibling?.textContent;

    expect(difference()).toBe("Not yet known");
    await user.type(statement, "1,000");
    await waitFor(() => expect(difference()).toBe("$750.00"));
    await user.clear(statement);
    await user.type(statement, "0");
    expect(difference()).toBe("-$250.00");
    await user.clear(statement);
    expect(difference()).toBe("Not yet known");
  });

  // A filtered register used to leave the difference unknown for good, since
  // the rows it had loaded could not prove the estimate.
  test("a cleared filter does not hide the difference", async () => {
    const { user, statement, inputsTo } = await openPanel(
      "/budgets/1/accounts/10?cleared=Unreconciled"
    );

    await user.type(statement, "250");
    await waitFor(() =>
      expect(screen.getByText("Difference").nextElementSibling?.textContent).toBe("$0.00")
    );
    expect(inputsTo("account.clearedBalanceAsOf")[0]).toEqual({
      budgetId: 1,
      accountId: 10,
      date: formatDateISO(new Date()),
    });
  });

  test("Finish says beside it what is left, not only in a tooltip", async () => {
    const { user, statement } = await openPanel();
    const finish = screen.getByRole("button", { name: "Finish" });
    const reason = () => document.getElementById(finish.getAttribute("aria-describedby") ?? "");

    expect(finish).toHaveProperty("disabled", true);
    expect(reason()?.textContent).toBe("Enter a statement balance");

    await user.type(statement, "373.45");
    await waitFor(() => expect(reason()?.textContent).toBe("$123.45 left to clear"));
    expect(finish).toHaveProperty("disabled", false);

    await user.clear(statement);
    await user.type(statement, "200");
    expect(reason()?.textContent).toBe("Cleared is $50.00 over the statement");

    await user.clear(statement);
    await user.type(statement, "250");
    expect(finish.getAttribute("aria-describedby")).toBeNull();
  });

  test("a statement that agrees finishes without an adjustment", async () => {
    const { user, statement, inputsTo } = await openPanel();

    await user.type(statement, "200+50");
    await user.click(screen.getByRole("button", { name: "Finish" }));

    await waitFor(() => expect(inputsTo("account.reconcile")).toHaveLength(1));
    expect(inputsTo("account.reconcile")[0]).toEqual({
      budgetId: 1,
      accountId: 10,
      statementDate: formatDateISO(new Date()),
      statementBalance: 250,
      adjustment: false,
    });
  });

  test("a statement that disagrees asks first, then sends the adjustment", async () => {
    const { user, statement, inputsTo } = await openPanel();

    await user.type(statement, "300");
    await user.click(screen.getByRole("button", { name: "Finish" }));
    expect(inputsTo("account.reconcile")).toHaveLength(0);

    await user.click(await screen.findByRole("button", { name: "Enter adjustment" }));
    await waitFor(() => expect(inputsTo("account.reconcile")).toHaveLength(1));
    expect(inputsTo("account.reconcile")[0]).toMatchObject({
      statementBalance: 300,
      adjustment: true,
    });
  });
});
