import { Button } from "@ui-sdk/react/button";
import { Download } from "lucide-react";
import { create } from "zustand";

type InstallPrompt = Event & { prompt: () => Promise<void> };

// Chrome and Edge fire this once, often before the sidebar mounts, so it is
// caught at load and kept here. Browsers without it (Safari) never show the item.
const useInstallPrompt = create<{ event: InstallPrompt | null }>(() => ({ event: null }));

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  useInstallPrompt.setState({ event: e as InstallPrompt });
});
window.addEventListener("appinstalled", () => useInstallPrompt.setState({ event: null }));

/** "Install app", shown only while the browser offers to install znab. */
export function InstallAppItem() {
  const event = useInstallPrompt((s) => s.event);
  if (!event) return null;

  return (
    <Button
      data-variant="ghost"
      className="justify-start text-muted-foreground"
      onClick={async () => {
        await event.prompt();
        // A prompt can only be used once, whatever the answer.
        useInstallPrompt.setState({ event: null });
      }}
    >
      <Download />
      Install app
    </Button>
  );
}
