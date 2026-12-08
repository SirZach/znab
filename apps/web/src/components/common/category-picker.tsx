import { useState } from "react";
import { Command, CommandEmpty, CommandInput, CommandList } from "@ui-sdk/react/command";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import type { CategoryOption } from "@/lib/category-options";
import { cn } from "@/lib/utils";
import { useSearchPicker } from "@/hooks/useSearchPicker";
import { searchFilter } from "@/lib/search-filter";

/** Picks a category from a searchable list: where a schedule files its money, or where a deleted category's history goes. */
export function CategoryPicker({
  options,
  categoryId,
  onChange,
  className,
}: {
  options: CategoryOption[];
  categoryId: number | null;
  onChange: (categoryId: number) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const picker = useSearchPicker();

  return (
    <Popover controller={picker.popover} open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            role="combobox"
            aria-expanded={open}
            // A value shown as a field, not the theme's popover-trigger button.
            data-slot="field-trigger"
            className={cn(
              "inline-flex items-center border border-input bg-background hover:bg-accent hover:text-accent-foreground justify-start text-left text-sm py-1.5 px-2",
              className
            )}
          />
        }
      >
        {categoryId ? (
          options.find((c) => c.id === categoryId)?.label
        ) : (
          <span className="text-muted-foreground">Category</span>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="start">
        <Command
          controller={picker.command}
          filter={searchFilter}
          items={options.map((c) => ({ value: String(c.id), label: c.label }))}
          onAction={(value) => {
            onChange(Number(value));
            setOpen(false);
          }}
          className="w-full border-0"
        >
          <CommandInput
            aria-label="Search categories"
            placeholder="Search categories..."
            onKeyDown={picker.onSearchKeyDown}
          />
          <CommandEmpty>No categories found.</CommandEmpty>
          <CommandList />
        </Command>
      </PopoverContent>
    </Popover>
  );
}
