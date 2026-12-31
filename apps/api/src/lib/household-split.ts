/**
 * The household split spreadsheet: what two people earned, what their master
 * budgets take, and how what is left over is shared out. Deliberately free of
 * database and tRPC imports, like the budget math beside it.
 */

import { fromCents, toCents } from "@znab/shared";

export type SplitPerson = { income: number; master: number };

export type HouseholdSplit = {
  incomeTotal: number;
  masterTotal: number;
  leftOver: number;
  saving: number;
  /** What each person puts in savings. Together they come to `saving`. */
  primarySaving: number;
  partnerSaving: number;
  /** What each person has once they have saved: the same, where it can be. */
  primaryLeftOver: number;
  partnerLeftOver: number;
};

/**
 * All dollars, worked in whole cents since these are amounts to type into a
 * budget. The household saves a percentage of what is left over, and nothing
 * in a month that spends more than it earns. Each person saves whatever leaves
 * them both with half of the rest. Someone with less than that half to begin
 * with saves nothing and keeps what they have, and the other saves it all; no
 * money moves between the two. The primary keeps an odd cent.
 */
export function computeHouseholdSplit(args: {
  primary: SplitPerson;
  partner: SplitPerson;
  savingsPercent: number;
}): HouseholdSplit {
  const { primary, partner, savingsPercent } = args;
  const incomeTotal = toCents(primary.income) + toCents(partner.income);
  const masterTotal = toCents(primary.master) + toCents(partner.master);
  const leftOver = incomeTotal - masterTotal;
  const saving = Math.round((Math.max(leftOver, 0) * savingsPercent) / 100);

  const half = Math.floor((leftOver - saving) / 2);
  const partnerOwn = toCents(partner.income) - toCents(partner.master);
  const partnerSaving = Math.min(Math.max(partnerOwn - half, 0), saving);
  const partnerLeftOver = partnerOwn - partnerSaving;

  return {
    incomeTotal: fromCents(incomeTotal),
    masterTotal: fromCents(masterTotal),
    leftOver: fromCents(leftOver),
    saving: fromCents(saving),
    primarySaving: fromCents(saving - partnerSaving),
    partnerSaving: fromCents(partnerSaving),
    primaryLeftOver: fromCents(leftOver - saving - partnerLeftOver),
    partnerLeftOver: fromCents(partnerLeftOver),
  };
}
