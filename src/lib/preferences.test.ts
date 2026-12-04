import { describe, expect, it } from "vitest";
import {
  DEFAULT_PREFERENCES,
  decimalSeparator,
  parsePreferences,
  serializePreferences,
} from "./preferences";

describe("preferences cookie", () => {
  it("round-trips", () => {
    const prefs = { theme: "dark", dateFormat: "eu", numberFormat: "space" } as const;
    expect(parsePreferences(serializePreferences(prefs))).toEqual(prefs);
  });

  it("falls back to defaults for a missing or damaged value", () => {
    expect(parsePreferences(undefined)).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences("nonsense")).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences("dark.bogus.comma")).toEqual({
      ...DEFAULT_PREFERENCES,
      theme: "dark",
    });
  });
});

describe("decimalSeparator", () => {
  it("uses a dot only for the comma-grouped format", () => {
    expect(decimalSeparator("comma")).toBe(".");
    expect(decimalSeparator("dot")).toBe(",");
    expect(decimalSeparator("space")).toBe(",");
  });
});
