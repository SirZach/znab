import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  Command,
  type CommandData,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "@ui-sdk/react/command";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { toggleAll, toggleFilterId } from "@/lib/report-filters";
import { cn } from "@/lib/utils";
import { useSearchPicker } from "@/hooks/useSearchPicker";
import { searchFilter } from "@/lib/search-filter";

export type FilterOptionGroup = { heading: string; options: { id: number; label: string }[] };

const ALL = "all";

/**
 * Picks some of a report's accounts or categories. `selected` undefined means
 * all of them, which is what the trigger says rather than counting them, and
 * the All item turns every one off as well as on, so one can be picked alone.
 */
export function FilterPicker({
  noun,
  groups,
  selected,
  onChange,
}: {
  /** Plural, lower case: "accounts", "categories". */
  noun: string;
  groups: FilterOptionGroup[];
  selected: number[] | undefined;
  onChange: (selected: number[] | undefined) => void;
}) {
  const [open, setOpen] = useState(false);
  const picker = useSearchPicker();
  const options = groups.flatMap((g) => g.options);
  const allIds = options.map((o) => o.id);
  const isTicked = (value: string) =>
    value === ALL ? !selected : !selected || selected.includes(Number(value));

  const summary = !selected
    ? `All ${noun}`
    : selected.length === 0
      ? `No ${noun}`
      : selected.length === 1
        ? (options.find((o) => o.id === selected[0])?.label ?? `1 of ${noun}`)
        : `${selected.length} ${noun}`;

  // A group's heading is searched too, so typing it finds every option in it.
  const items: CommandData = [
    { value: ALL, label: `All ${noun}` },
    ...groups.map((group) => ({
      type: "group" as const,
      label: group.heading,
      items: group.options.map((o) => ({
        value: String(o.id),
        label: o.label,
        keywords: [group.heading],
      })),
    })),
  ];

  function renderItems(entries: CommandData): React.ReactNode {
    return entries.map((entry) => {
      if (typeof entry === "string") return null;
      if ("type" in entry) {
        if (entry.type !== "group") return null;
        return (
          <CommandGroup key={entry.label}>
            <CommandGroupLabel>{entry.label}</CommandGroupLabel>
            {renderItems(entry.items)}
          </CommandGroup>
        );
      }
      return (
        <CommandItem key={entry.value} value={entry.value} label={entry.label}>
          <Check className={cn(!isTicked(entry.value) && "invisible")} />
          {entry.label}
        </CommandItem>
      );
    });
  }

  return (
    <Popover controller={picker.popover} open={open} onOpenChange={setOpen}>
      <PopoverTrigger data-size="sm" role="combobox" className="max-w-56 font-normal">
        <span className="truncate">{summary}</span>
        <ChevronDown className="opacity-60" />
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="start">
        <Command
          controller={picker.command}
          filter={searchFilter}
          items={items}
          onAction={(value) =>
            onChange(
              value === ALL ? toggleAll(selected) : toggleFilterId(selected, Number(value), allIds)
            )
          }
          className="w-full border-0"
        >
          <CommandInput
            aria-label={`Search ${noun}`}
            placeholder={`Search ${noun}...`}
            onKeyDown={picker.onSearchKeyDown}
          />
          <CommandEmpty>No {noun} found.</CommandEmpty>
          <CommandList>{(state) => renderItems(state.items)}</CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
