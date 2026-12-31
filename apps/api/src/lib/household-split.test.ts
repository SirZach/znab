import { describe, expect, test } from "bun:test";
import { computeHouseholdSplit } from "./household-split";

describe("computeHouseholdSplit", () => {
  test("each saves what leaves them both with half of what remains", () => {
    const split = computeHouseholdSplit({
      primary: { income: 6000, master: 2500 },
      partner: { income: 4500, master: 2000 },
      savingsPercent: 40,
    });
    expect(split).toEqual({
      incomeTotal: 10500,
      masterTotal: 4500,
      leftOver: 6000,
      saving: 2400,
      primarySaving: 1700,
      partnerSaving: 700,
      primaryLeftOver: 1800,
      partnerLeftOver: 1800,
    });
  });

  test("a partner with less than half saves nothing and the primary saves it all", () => {
    const split = computeHouseholdSplit({
      primary: { income: 13049.06, master: 6399.68 },
      partner: { income: 5956.54, master: 3722.56 },
      savingsPercent: 40,
    });
    expect(split).toEqual({
      incomeTotal: 19005.6,
      masterTotal: 10122.24,
      leftOver: 8883.36,
      saving: 3553.34,
      primarySaving: 3553.34,
      partnerSaving: 0,
      primaryLeftOver: 3096.04,
      partnerLeftOver: 2233.98,
    });
  });

  test("a primary with less than half saves nothing and the partner saves it all", () => {
    const split = computeHouseholdSplit({
      primary: { income: 3000, master: 2500 },
      partner: { income: 5000, master: 1500 },
      savingsPercent: 25,
    });
    expect(split.primarySaving).toBe(0);
    expect(split.partnerSaving).toBe(1000);
    expect(split.primaryLeftOver).toBe(500);
    expect(split.partnerLeftOver).toBe(2500);
  });

  test("saving nothing leaves each with their own", () => {
    const split = computeHouseholdSplit({
      primary: { income: 5000, master: 2000 },
      partner: { income: 3000, master: 1000 },
      savingsPercent: 0,
    });
    expect(split.primarySaving).toBe(0);
    expect(split.partnerSaving).toBe(0);
    expect(split.primaryLeftOver).toBe(3000);
    expect(split.partnerLeftOver).toBe(2000);
  });

  test("saving everything leaves nobody anything", () => {
    const split = computeHouseholdSplit({
      primary: { income: 5000, master: 2000 },
      partner: { income: 3000, master: 1000 },
      savingsPercent: 100,
    });
    expect(split.primarySaving).toBe(3000);
    expect(split.partnerSaving).toBe(2000);
    expect(split.primaryLeftOver).toBe(0);
    expect(split.partnerLeftOver).toBe(0);
  });

  test("the primary keeps an odd cent, and the savings still add up", () => {
    const split = computeHouseholdSplit({
      primary: { income: 100.01, master: 0 },
      partner: { income: 100, master: 0 },
      savingsPercent: 10,
    });
    expect(split.saving).toBe(20);
    expect(split.primarySaving).toBe(10);
    expect(split.partnerSaving).toBe(10);
    expect(split.primaryLeftOver).toBe(90.01);
    expect(split.partnerLeftOver).toBe(90);
  });

  test("a month that spends more than it earns saves nothing", () => {
    const split = computeHouseholdSplit({
      primary: { income: 1000, master: 2500 },
      partner: { income: 500, master: 200 },
      savingsPercent: 40,
    });
    expect(split.leftOver).toBe(-1200);
    expect(split.saving).toBe(0);
    expect(split.primarySaving).toBe(0);
    expect(split.partnerSaving).toBe(0);
    expect(split.primaryLeftOver).toBe(-1500);
    expect(split.partnerLeftOver).toBe(300);
  });
});
