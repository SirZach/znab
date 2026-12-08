import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Command,
  type CommandData,
  type CommandDataItem,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  type ListFilter,
} from "@ui-sdk/react/command";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { cn } from "@/lib/utils";
import { useSearchPicker } from "@/hooks/useSearchPicker";
import { searchScore } from "@/lib/search-filter";

type Payee = { id: number; name: string };

// The create choice's value in the list, which no payee id can collide with.
const CREATE = "create";

// Every transfer payee is named "Transfer : <account>", and with the account
// name pushed back past that prefix a search for it ranked below any payee
// that merely started the same way. Transfers are searched by account name,
// and a plain payee scores a hair lower so a transfer wins a tie with it. The
// create choice always shows, ranked last.
const searchPayees: ListFilter = (item, search) => {
  if (item.value === CREATE) return Number.MIN_VALUE;
  const account = item.label.replace(/^Transfer : /, "");
  const score = searchScore(account, search);
  return account === item.label ? score * 0.999 : score;
};

/**
 * The payee picker for the register and scheduled transactions. What is typed
 * is a search, never a payee: it only reaches the row as an existing payee or,
 * through the create choice in the list, a new one somebody asked for by name.
 *
 * Leaving the picker with a search in it takes the closest payee rather than
 * the text, since a half typed name is almost always one already in use. Tab
 * with nothing matching stays put on the create choice, so a new payee is only
 * ever made by picking it. Escape throws the search away.
 */
export function PayeePicker<P extends Payee>({
  payees,
  payeeId,
  payeeName,
  onPick,
  onCreate,
  triggerRef,
  tabIndex,
  variant = "ghost",
  className,
}: {
  payees: P[] | undefined;
  payeeId: number | null;
  payeeName: string;
  onPick: (payee: P) => void;
  onCreate: (name: string) => void;
  triggerRef?: React.Ref<HTMLButtonElement>;
  tabIndex?: number;
  /** Ghost sits flush in a register row; outline matches a form's fields. */
  variant?: "ghost" | "outline";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const picker = useSearchPicker(CREATE);

  const name = query.trim();
  const exists = payees?.some((p) => p.name.toLowerCase() === name.toLowerCase());

  // Imported names can carry stray spaces, which only get in the search's way.
  const items: CommandData = [
    ...(payees ?? []).map((p) => ({ value: String(p.id), label: p.name.trim() })),
    ...(name && !exists ? [{ value: CREATE, label: `Create payee "${name}"` }] : []),
  ];

  // The highlighted payee, which is the closest match while a search is typed.
  function closest() {
    if (!name) return undefined;
    const id = picker.command.getValue();
    return payees?.find((p) => String(p.id) === id);
  }

  function close() {
    setOpen(false);
    setQuery("");
  }

  function pick(payee: P) {
    close();
    onPick(payee);
  }

  function create() {
    close();
    onCreate(name);
  }

  return (
    <Popover
      controller={picker.popover}
      open={open}
      onOpenChange={(next, details) => {
        if (next) return setOpen(true);
        const payee = details.reason === "escape-key" ? undefined : closest();
        if (payee) pick(payee);
        else close();
      }}
    >
      <PopoverTrigger
        // A letter typed at the closed picker opens it and starts the search,
        // so a payee is two keystrokes away rather than an Enter and then two.
        onKeyDown={(e) => {
          if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return;
          e.preventDefault();
          setQuery(e.key);
          setOpen(true);
        }}
        render={
          <button
            type="button"
            ref={triggerRef}
            tabIndex={tabIndex}
            role="combobox"
            aria-expanded={open}
            // A value shown as a field, not the theme's popover-trigger button.
            data-slot="field-trigger"
            className={cn(
              "inline-flex w-full items-center justify-start text-left text-sm text-foreground hover:bg-accent hover:text-accent-foreground",
              variant === "ghost" ? "py-0.5 px-1" : "border border-input bg-background py-1.5 px-2",
              className
            )}
          />
        }
      >
        {payeeId
          ? payees?.find((p) => p.id === payeeId)?.name
          : payeeName || <span className="text-muted-foreground">Payee</span>}
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="start">
        <Command
          controller={picker.command}
          items={items}
          filter={searchPayees}
          query={query}
          onQueryChange={setQuery}
          onAction={(value) => {
            if (value === CREATE) return create();
            const payee = payees?.find((p) => String(p.id) === value);
            if (payee) pick(payee);
          }}
          className="w-full border-0"
        >
          <CommandInput
            aria-label="Search payees"
            placeholder="Search payees..."
            onKeyDown={picker.onSearchKeyDown}
          />
          <CommandEmpty>No payees found.</CommandEmpty>
          <CommandList>
            {(state) =>
              state.items.map((entry) => {
                const { value, label } = entry as CommandDataItem;
                return (
                  <CommandItem key={value} value={value} label={label}>
                    {value === CREATE && <Plus className="h-3.5 w-3.5 opacity-60" />}
                    {label}
                  </CommandItem>
                );
              })
            }
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
