import { describe, expect, test } from "bun:test";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderRoute } from "./router";

const fixtures = {
  "budget.byId": { id: 1, name: "Household" },
  "account.list": [],
  "category.list": [],
  "report.netWorth": { series: [] },
};

describe("reports", () => {
  test("opening one from the launcher loads and shows it", async () => {
    await renderRoute("/budgets/1/reports", { fixtures });

    await userEvent.click(await screen.findByText("Net Worth"));

    expect(await screen.findByRole("heading", { name: "Net Worth" })).toBeTruthy();
  });

  test("an id no report has says so", async () => {
    await renderRoute("/budgets/1/reports/nope", { fixtures });
    expect(await screen.findByText("Unknown report: nope")).toBeTruthy();
  });
});
