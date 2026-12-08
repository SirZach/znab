import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import {
  Calendar,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
} from "@ui-sdk/react/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { cn, formatDateISO, formatDateShort } from "@/lib/utils";

/** Picks a schedule's next date. */
export function ScheduleDatePicker({
  date,
  onChange,
  className,
}: {
  date: Date;
  onChange: (date: Date) => void;
  className?: string;
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            // A value shown as a field, not the theme's popover-trigger button.
            data-slot="field-trigger"
            className={cn("inline-flex items-center border border-input bg-background hover:bg-accent hover:text-accent-foreground justify-start text-sm py-1.5 px-2", className)}
          />
        }
      >
        <CalendarIcon className="mr-2 h-3.5 w-3.5 opacity-50" />
        {formatDateShort(date)}
      </PopoverTrigger>
      <PopoverContent align="start" initialFocus='[data-slot="calendar-day"][tabindex="0"]'>
        <Calendar
          // The popover is the frame; the calendar's own would double it.
          className="border-0 p-0"
          value={formatDateISO(date)}
          onValueChange={(next) => typeof next === "string" && onChange(new Date(`${next}T00:00:00`))}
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
  );
}
