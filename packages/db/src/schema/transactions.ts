import {
  pgTable, serial, text, timestamp, integer, boolean, numeric, date, unique, check, index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { CLEARED_VALUES } from "@znab/shared";
import { FLAG_COLORS, oneOf } from "./checks";
import { budgets } from "./budgets";
import { accounts } from "./accounts";
import { categories } from "./categories";
import { payees } from "./payees";

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  ynabId: text("ynab_id").notNull(),
  budgetId: integer("budget_id")
    .notNull()
    .references(() => budgets.id),
  accountId: integer("account_id")
    .notNull()
    .references(() => accounts.id),
  payeeId: integer("payee_id").references(() => payees.id),
  categoryId: integer("category_id").references(() => categories.id),
  // Raw YNAB category ID — preserved for special IDs like Category/__ImmediateIncome__
  categoryYnabId: text("category_ynab_id"),
  // positive = inflow, negative = outflow
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  date: date("date").notNull(),
  // Uncleared | Cleared | Reconciled
  cleared: text("cleared").notNull().default("Uncleared"),
  accepted: boolean("accepted").notNull().default(true),
  memo: text("memo"),
  // No longer read or written: znab dropped transaction flags
  flagColor: text("flag_color"),
  isTransfer: boolean("is_transfer").notNull().default(false),
  transferAccountId: integer("transfer_account_id").references(() => accounts.id),
  // ynab_id of the paired transfer transaction
  transferTransactionId: text("transfer_transaction_id"),
  isSplit: boolean("is_split").notNull().default(false),
  dateFromSchedule: date("date_from_schedule"),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
}, (t) => [
  unique().on(t.budgetId, t.ynabId),
  // The register, and reconcile's cleared balance as of a date
  index("transactions_account_id_date_idx").on(t.accountId, t.date),
  // The month engine and the reports, which read a budget's money by date
  index("transactions_budget_id_date_idx").on(t.budgetId, t.date),
  // A payee's or category's rows: the payee and category drill-down reports,
  // merge and delete, and the foreign key checks when a payee or category goes
  index("transactions_payee_id_idx").on(t.payeeId),
  index("transactions_category_id_idx").on(t.categoryId),
  check("transactions_cleared_check", oneOf(t.cleared, CLEARED_VALUES)),
  check("transactions_flag_color_check", oneOf(t.flagColor, FLAG_COLORS)),
]);

export const subTransactions = pgTable("sub_transactions", {
  id: serial("id").primaryKey(),
  ynabId: text("ynab_id").notNull(),
  transactionId: integer("transaction_id")
    .notNull()
    .references(() => transactions.id),
  categoryId: integer("category_id").references(() => categories.id),
  categoryYnabId: text("category_ynab_id"),
  payeeId: integer("payee_id").references(() => payees.id),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  memo: text("memo"),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
}, (t) => [unique().on(t.transactionId, t.ynabId)]);

export const transactionsRelations = relations(transactions, ({ one, many }) => ({
  budget: one(budgets, { fields: [transactions.budgetId], references: [budgets.id] }),
  account: one(accounts, { fields: [transactions.accountId], references: [accounts.id] }),
  payee: one(payees, { fields: [transactions.payeeId], references: [payees.id] }),
  category: one(categories, { fields: [transactions.categoryId], references: [categories.id] }),
  transferAccount: one(accounts, {
    fields: [transactions.transferAccountId],
    references: [accounts.id],
    relationName: "transferAccount",
  }),
  subTransactions: many(subTransactions),
}));

export const subTransactionsRelations = relations(subTransactions, ({ one }) => ({
  transaction: one(transactions, { fields: [subTransactions.transactionId], references: [transactions.id] }),
  category: one(categories, { fields: [subTransactions.categoryId], references: [categories.id] }),
  payee: one(payees, { fields: [subTransactions.payeeId], references: [payees.id] }),
}));

export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
export type SubTransaction = typeof subTransactions.$inferSelect;
export type NewSubTransaction = typeof subTransactions.$inferInsert;
