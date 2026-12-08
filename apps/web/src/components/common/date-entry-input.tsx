import { type ComponentProps, useState } from "react";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import {
  Calendar,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
} from "@ui-sdk/react/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { UnderlineInput } from "@/components/common/underline-input";
import { offsetDays, parseDateEntry } from "@/lib/date-entry";
import { cn, formatDateISO, formatDateShort } from "@/lib/utils";

/**
 * A date typed the way a register takes one (see `parseDateEntry`), with the
 * arrow keys stepping a day and a calendar beside it for picking instead.
 * `onKeyDown` sees every key the arrows leave alone.
 */
export function DateEntryInput({
  value,
  onChange,
  onKeyDown,
  className,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "type"> & {
  value: Date | undefined;
  /** Undefined only when the calendar's selected day is clicked again. */
  onChange: (date: Date | undefined) => void;
}) {
  const [open, setOpen] = useState(false);
  // What is in the field while it is being typed into. Null means nothing is
  // being typed, so the field shows the date it actually holds.
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-0.5">
      <UnderlineInput
        type="text"
        className={cn("tabular-nums", className)}
        {...props}
        // The date held, unless somebody is part way through typing another
        // one, in which case theirs stands untouched.
        value={draft ?? (value ? formatDateShort(value) : "")}
        onChange={(e) => {
          setDraft(e.target.value);
          const parsed = parseDateEntry(e.target.value);
          if (parsed) onChange(parsed);
        }}
        // Whatever was typed is dropped on the way out and the field falls
        // back to the date that was understood, so half a date never sticks.
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          // A day either side is the commonest correction there is, and the
          // arrows are otherwise doing nothing in a text field.
          if ((e.key === "ArrowUp" || e.key === "ArrowDown") && value) {
            e.preventDefault();
            setDraft(null);
            onChange(offsetDays(value, e.key === "ArrowUp" ? 1 : -1));
            return;
          }
          if (e.key === "Enter") setDraft(null);
          onKeyDown?.(e);
        }}
      />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          tabIndex={-1}
          data-variant="ghost"
          data-size="sm"
          aria-label="Pick a date from a calendar"
          className="shrink-0"
        >
          <CalendarIcon className="h-3.5 w-3.5 opacity-50" />
        </PopoverTrigger>
        <PopoverContent align="start" initialFocus='[data-slot="calendar-day"][tabindex="0"]'>
          <Calendar
            // The popover is the frame; the calendar's own would double it.
            className="border-0 p-0"
            value={value ? formatDateISO(value) : null}
            // Clicking the selected day again clears it, as it always has.
            deselectable
            onValueChange={(next) => {
              setDraft(null);
              onChange(typeof next === "string" ? new Date(`${next}T00:00:00`) : undefined);
              setOpen(false);
            }}
          >
            <CalendarPrevious>
              <ChevronLeftIcon />
            </CalendarPrevious>
            <CalendarHeading />
            <CalendarNext>
              <ChevronRightIcon />
            </CalendarNext>
            <CalendarGrid />
          </Calendar>
        </PopoverContent>
      </Popover>
    </div>
  );
}
