import { useState } from "react";
import { initialSidebarCollapsed, SIDEBAR_COLLAPSED_KEY } from "@/lib/sidebar-collapsed";

/** Narrower than this, a screen is a tablet and the sidebar starts as the rail. */
const TABLET = "(width < 64rem)";

/**
 * Whether the budget sidebar is minimized to its icon rail, remembered on this
 * device. Browser storage can be unavailable, and this is only a convenience,
 * so every access is guarded.
 */
export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    } catch {
      // No storage: fall back to the width.
    }
    const isTablet = typeof window.matchMedia === "function" && window.matchMedia(TABLET).matches;
    return initialSidebarCollapsed(saved, isTablet);
  });

  const onCollapsedChange = (next: boolean) => {
    setCollapsed(next);
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
    } catch {
      // Not worth surfacing. The toggle still works, it just won't remember.
    }
  };

  return { collapsed, onCollapsedChange };
}
