import { Field, FieldLabel } from "@ui-sdk/react/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";

/**
 * A labelled budget picker. `items` is given to Select so the trigger shows the
 * chosen budget's name, not its id.
 */
export function BudgetSelect({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: { value: number; label: string }[];
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Select
        items={items}
        value={value}
        onValueChange={(next) => onChange(next)}
        placeholder="Choose a budget..."
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((b) => (
            <SelectItem key={b.value} value={b.value}>
              {b.label}
              <SelectItemIndicator />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
