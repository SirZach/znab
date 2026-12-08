import { describe, expect, test } from "bun:test";
import { initialSidebarCollapsed } from "./sidebar-collapsed";

describe("initialSidebarCollapsed", () => {
  test("a saved choice wins over the width", () => {
    expect(initialSidebarCollapsed("true", false)).toBe(true);
    expect(initialSidebarCollapsed("false", true)).toBe(false);
  });

  test("without a saved choice, a tablet starts collapsed and a desktop expanded", () => {
    expect(initialSidebarCollapsed(null, true)).toBe(true);
    expect(initialSidebarCollapsed(null, false)).toBe(false);
  });

  test("an unreadable value counts as no choice", () => {
    expect(initialSidebarCollapsed("yes", true)).toBe(true);
    expect(initialSidebarCollapsed("", false)).toBe(false);
  });
});
