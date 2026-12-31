import { describe, expect, test } from "bun:test";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderRoute } from "./router";

const checking = {
  id: 10,
  name: "Checking",
  accountType: "Checking",
  onBudget: true,
  hidden: false,
  note: null,
  balance: 100,
};

const fixtures = {
  "budget.byId": { id: 1, name: "Household" },
  "account.list": [checking],
};

const submit = () => screen.queryByRole("button", { name: "Add account" });
const nameField = () => screen.queryByLabelText("Name");

async function openPage(url = "/budgets/1/accounts", accounts: unknown[] = [checking]) {
  const rendered = await renderRoute(url, { fixtures: { ...fixtures, "account.list": accounts } });
  await screen.findByRole("heading", { name: "Accounts" });
  return { ...rendered, user: userEvent.setup() };
}

describe("accounts page", () => {
  test("the new account form stays shut until asked for, and shuts again", async () => {
    const { user } = await openPage();
    expect(nameField()).toBeNull();

    await user.click(screen.getByRole("button", { name: "New account" }));
    await waitFor(() => expect(nameField()).not.toBeNull());

    await user.click(screen.getByRole("button", { name: "Close form" }));
    await waitFor(() => expect(nameField()).toBeNull());
  });

  test("adding sends the account and leaves the form open for the next one", async () => {
    const { user, inputsTo } = await openPage("/budgets/1/accounts?add=true");

    await user.type(nameField()!, "Savings");
    await user.click(submit()!);

    await waitFor(() => expect(inputsTo("account.create")).toHaveLength(1));
    expect(inputsTo("account.create")[0]).toMatchObject({ budgetId: 1, name: "Savings" });
    await waitFor(() => expect((nameField() as HTMLInputElement).value).toBe(""));
  });

  test("the sidebar's Add account opens the form", async () => {
    const { user } = await openPage();

    await user.click(document.querySelector<HTMLElement>('a[href$="/accounts?add=true"]')!);
    await waitFor(() => expect(nameField()).not.toBeNull());
  });

  test("a budget with no accounts shows the form straight away", async () => {
    await openPage("/budgets/1/accounts", []);
    expect(nameField()).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Close form" })).toBeNull();
  });
});
