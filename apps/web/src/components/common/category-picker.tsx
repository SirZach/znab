import { useState } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import type { CategoryOption } from "@/lib/category-options";
import { cn } from "@/lib/utils";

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

  return (
    <Popover open={open} onOpenChange={setOpen}>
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
        <Command>
          <CommandInput placeholder="Search categories..." />
          <CommandList>
            <CommandEmpty>No categories found.</CommandEmpty>
            <CommandGroup>
              {options.map((c) => (
                <CommandItem
                  key={c.id}
                  value={c.label}
                  onSelect={() => {
                    onChange(c.id);
                    setOpen(false);
                  }}
                >
                  {c.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
