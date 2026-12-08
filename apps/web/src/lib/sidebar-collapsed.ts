/** Where the sidebar's collapsed choice is kept, per device rather than per budget. */
export const SIDEBAR_COLLAPSED_KEY = "znab:sidebar-collapsed";

/**
 * Whether the sidebar starts as the icon rail. A saved choice wins; without
 * one, a tablet width starts collapsed to leave the page its room.
 */
export function initialSidebarCollapsed(saved: string | null, isTablet: boolean): boolean {
  if (saved === "true") return true;
  if (saved === "false") return false;
  return isTablet;
}
