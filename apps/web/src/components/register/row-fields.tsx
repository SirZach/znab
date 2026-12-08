import { useRef, useState } from "react";
import { Lock } from "lucide-react";
import { Command, CommandEmpty, CommandInput, CommandList } from "@ui-sdk/react/command";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { MoneyInput } from "@/components/common/money-input";
import { UnderlineInput } from "@/components/common/underline-input";
import { FlagCell } from "@/components/register/flag-cell";
import { PayeePicker } from "@/components/common/payee-picker";
import { DateEntryInput } from "@/components/common/date-entry-input";
import { useSearchPicker } from "@/hooks/useSearchPicker";
import { searchFilter } from "@/lib/search-filter";
import { type AmountColumn, amountColumnFor } from "@/lib/amount-column";
import type { PayeeAutofillPatch, PayeeAutofillSource } from "@/lib/payee-autofill";
import type { RegisterCategoryOption } from "@/lib/category-options";
import type { RegisterFields } from "@/lib/register-row";

/** A payee as the picker needs it: enough to list it and to autofill from it. */
type PickablePayee = PayeeAutofillSource & { id: number; name: string };

/**
 * The fields of a row that may not be changed where it is being edited, and
 * why. A locked field is shown as what it holds rather than as a dead control,
 * so nobody types into something the save would throw away.
 */
export type RegisterRowLocks = {
  payee?: string;
  category?: { label: string; reason: string };
  amount?: string;
};

const lockedClass = "flex items-center gap-1.5 text-muted-foreground";

/**
 * The editable cells of a register row: flag, date, check number, payee,
 * category, memo, outflow and inflow. Shared so the add row and the row being
 * edited cannot drift apart. The row itself, its two trailing cells and its draft belong to
 * the caller, which is what keeps the three stacked tables' columns lined up.
 */
export function RegisterRowFields({
  fields,
  onChange,
  payees,
  categoryOptions,
  autofill,
  locks = {},
  onSubmit,
  onCancel,
  tabIndexBase,
  autoFocus,
  dateInputRef,
  columnForCategory = (categoryId) => amountColumnFor(categoryId, []),
}: {
  fields: RegisterFields;
  /** Only the keys that changed; the caller merges them into its draft. */
  onChange: (patch: Partial<RegisterFields>) => void;
  payees: PickablePayee[] | undefined;
  categoryOptions: RegisterCategoryOption[];
  autofill: (payee: PayeeAutofillSource, draft: RegisterFields) => PayeeAutofillPatch;
  locks?: RegisterRowLocks;
  onSubmit: () => void;
  onCancel?: () => void;
  /** First tab stop, for a row that sits ahead of the rest of the page. */
  tabIndexBase?: number;
  autoFocus?: boolean;
  /**
   * The date field, handed back so the register can return to it once a row
   * has saved. Entering a run of transactions is the same few keystrokes over
   * and over, and the one thing that stopped it being continuous was that the
   * add row let go of the keyboard the moment it was used.
   */
  dateInputRef?: React.Ref<HTMLInputElement>;
  /**
   * The money column Tab goes to once a category is picked. Without one, only
   * income goes to Inflow.
   */
  columnForCategory?: (categoryId: RegisterFields["categoryId"]) => AmountColumn;
  /**
   * The number this account is up to, offered as the check field's placeholder
   * rather than typed into it: most rows are not cheques, and prefilling would
   * put a check number on every one of them.
   */
}) {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const categoryPicker = useSearchPicker();

  const categoryTriggerRef = useRef<HTMLButtonElement>(null);
  const categoryListRef = useRef<HTMLDivElement>(null);
  const skipFocusOpen = useRef(false);
  const memoRef = useRef<HTMLInputElement>(null);
  const outflowRef = useRef<HTMLInputElement>(null);
  const inflowRef = useRef<HTMLInputElement>(null);

  const tab = (n: number) => (tabIndexBase === undefined ? undefined : tabIndexBase + n);

  // Memo is rarely used, so it is out of the Tab order: the category hands
  // straight to whichever money column it usually takes, and the memo is only
  // ever clicked into. An amount already typed keeps its own column. The memo
  // when the amount is locked, since nothing else in the row is left to type in.
  function amountInput(categoryId: RegisterFields["categoryId"]) {
    const inflow =
      !fields.outflow.trim() &&
      (fields.inflow.trim() !== "" || columnForCategory(categoryId) === "inflow");
    return (inflow ? inflowRef : outflowRef).current;
  }

  function focusAmount(categoryId: RegisterFields["categoryId"]) {
    setTimeout(() => (amountInput(categoryId) ?? memoRef.current)?.focus(), 0);
  }

  // The category picker, or the amount when the category is locked. Judged
  // once the pick has rendered, since picking a transfer payee can lock the
  // category and take its picker away.
  function focusAfterPayee() {
    setTimeout(
      () => (categoryTriggerRef.current ?? amountInput(null) ?? memoRef.current)?.focus(),
      0
    );
  }

  // Tab from anywhere in the category cell (its button, its empty search, or
  // a clicked into memo) goes to the money column, never to whatever the
  // browser's next stop is. Left to the browser when the amount is locked.
  function tabToAmount(e: React.KeyboardEvent) {
    if (e.key !== "Tab" || e.shiftKey || !amountInput(fields.categoryId)) return;
    e.preventDefault();
    setCategoryOpen(false);
    focusAmount(fields.categoryId);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") onSubmit();
    if (e.key === "Escape") onCancel?.();
  }

  return (
    <>
      <FlagCell
        value={fields.flagColor}
        onSelect={(flagColor) => onChange({ flagColor })}
        tabIndex={tab(0)}
      />

      <td className="px-6 py-2">
        <DateEntryInput
          ref={dateInputRef}
          tabIndex={tab(1)}
          // A row opened for editing starts where the add row does, not in the
          // memo, which Tab never reaches.
          autoFocus={autoFocus}
          aria-label="Date"
          placeholder="Date"
          value={fields.date}
          onChange={(date) => onChange({ date })}
          onKeyDown={handleKeyDown}
        />
      </td>

      <td className="px-4 py-2">
        {locks.payee ? (
          <span title={locks.payee} className={lockedClass}>
            <Lock size={12} className="shrink-0" />
            {fields.payeeName || "—"}
          </span>
        ) : (
          <PayeePicker
            payees={payees}
            payeeId={fields.payeeId}
            payeeName={fields.payeeName}
            tabIndex={tab(2)}
            onPick={(p) => {
              // YNAB 4 prefills the rest of the row from what this payee
              // usually uses. A brand new payee skips this entirely, since
              // there is nothing remembered yet.
              onChange({ payeeId: p.id, payeeName: p.name, ...autofill(p, fields) });

              // A payee can file under more than one category, so a remembered
              // one is only a suggestion: the picker opens on it, and Enter or
              // Tab confirms it.
              focusAfterPayee();
            }}
            onCreate={(name) => {
              onChange({ payeeId: null, payeeName: name });
              focusAfterPayee();
            }}
          />
        )}
      </td>

      <td className="px-4 py-2">
        {locks.category ? (
          <span title={locks.category.reason} className={lockedClass}>
            <Lock size={12} className="shrink-0" />
            {locks.category.label}
          </span>
        ) : (
          <Popover
            controller={categoryPicker.popover}
            open={categoryOpen}
            onOpenChange={(next, details) => {
              if (details.reason === "escape-key") skipFocusOpen.current = true;
              setCategoryOpen(next);
            }}
          >
            <PopoverTrigger
              onKeyDown={tabToAmount}
              // Tabbing in opens the picker. A click opens it by itself, and
              // focus handed back by the picker (Escape, Shift+Tab) leaves it
              // shut; opening on those too toggled a click shut again and made
              // Escape reopen it.
              onPointerDown={() => {
                skipFocusOpen.current = true;
              }}
              onPointerUp={() => {
                skipFocusOpen.current = false;
              }}
              onFocus={(e) => {
                const skip =
                  skipFocusOpen.current || categoryListRef.current?.contains(e.relatedTarget);
                skipFocusOpen.current = false;
                if (!skip) setCategoryOpen(true);
              }}
              render={
                <button
                  type="button"
                  ref={categoryTriggerRef}
                  tabIndex={tab(3)}
                  role="combobox"
                  aria-expanded={categoryOpen}
                  // A value shown as a field, not the theme's popover-trigger button.
                  data-slot="field-trigger"
                  className="inline-flex items-center hover:bg-accent hover:text-accent-foreground w-full justify-start text-left text-sm py-0.5 px-1 text-foreground"
                />
              }
            >
              {fields.categoryId ? (
                categoryOptions.find((c) => c.id === fields.categoryId)?.label
              ) : (
                <span className="text-muted-foreground">Category</span>
              )}
            </PopoverTrigger>
            <PopoverContent className="w-72 p-0" align="start">
              <Command
                ref={categoryListRef}
                controller={categoryPicker.command}
                filter={searchFilter}
                items={categoryOptions.map((c) => ({ value: String(c.id), label: c.label }))}
                // Opens on the category the row already holds, so confirming
                // it is a keystroke.
                defaultValue={fields.categoryId == null ? null : String(fields.categoryId)}
                onAction={(value) => {
                  const option = categoryOptions.find((c) => String(c.id) === value);
                  if (!option) return;
                  onChange({ categoryId: option.id });
                  setCategoryOpen(false);
                  focusAmount(option.id);
                }}
                className="w-full border-0"
              >
                <CommandInput
                  aria-label="Search categories"
                  placeholder="Search categories..."
                  onKeyDown={(e) => {
                    // With a search typed, Tab picks the closest match and
                    // onAction moves on. With none, it keeps what the row holds.
                    if (!e.currentTarget.value.trim()) tabToAmount(e);
                    categoryPicker.onSearchKeyDown(e);
                  }}
                />
                <CommandEmpty>No categories found.</CommandEmpty>
                <CommandList />
              </Command>
            </PopoverContent>
          </Popover>
        )}
      </td>

      <td className="px-4 py-2">
        <UnderlineInput
          type="text"
          ref={memoRef}
          tabIndex={-1}
          aria-label="Memo"
          placeholder="Memo"
          value={fields.memo}
          onChange={(e) => onChange({ memo: e.target.value })}
          onKeyDown={(e) => {
            handleKeyDown(e);
            tabToAmount(e);
            if (e.key === "Tab" && e.shiftKey && categoryTriggerRef.current) {
              e.preventDefault();
              categoryTriggerRef.current.focus();
            }
          }}
        />
      </td>

      {[
        {
          label: "Outflow",
          ref: outflowRef,
          value: fields.outflow,
          set: (outflow: string) => onChange({ outflow }),
        },
        {
          label: "Inflow",
          ref: inflowRef,
          value: fields.inflow,
          set: (inflow: string) => onChange({ inflow }),
        },
      ].map((column, i) => (
        <td key={column.label} className="px-4 py-2">
          {locks.amount ? (
            <p title={locks.amount} className="text-right text-muted-foreground tabular-nums">
              {column.value}
            </p>
          ) : (
            <MoneyInput
              variant="underline"
              ref={column.ref}
              tabIndex={tab(5 + i)}
              aria-label={column.label}
              value={column.value}
              onChange={(e) => column.set(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          )}
        </td>
      ))}
    </>
  );
}
