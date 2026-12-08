import { useState } from "react";
import { createCommandController } from "@ui-sdk/react/command";
import { createPopoverController } from "@ui-sdk/react/popover";

/**
 * Controllers for a Command searched inside a Popover, and the keys its search
 * field adds to ui-sdk's. Escape shuts the picker even with a search typed,
 * where Command alone would clear the search first. Tab with a search typed
 * runs the highlighted item as Enter does, so every picker can be left with
 * its closest match; `noTabPick` names an item only ever picked on purpose.
 */
export function useSearchPicker(noTabPick?: string) {
  const [popover] = useState(() => createPopoverController());
  const [command] = useState(() => createCommandController());

  function onSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      popover.close({ reason: "escape-key", event: e.nativeEvent });
    } else if (e.key === "Tab" && e.currentTarget.value.trim()) {
      e.preventDefault();
      const value = command.getValue();
      if (value != null && value !== noTabPick) command.run();
    }
  }

  return { popover, command, onSearchKeyDown };
}
