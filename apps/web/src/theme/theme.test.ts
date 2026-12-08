import { describe, expect, it, beforeEach } from "vitest";
import { DEFAULT_THEME, THEME_STORAGE_KEY } from "./ThemeContext";

describe("theme defaults", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("defaults to dark when nothing is stored", () => {
    expect(DEFAULT_THEME).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("persists light when set", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });
});
