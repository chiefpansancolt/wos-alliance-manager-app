import { describe, expect, it } from "vitest";
import {
  formatFurnace,
  formatPower,
  furnaceFromGameLevel,
  furnaceOptions,
  parsePower,
} from "./labels";

describe("formatFurnace", () => {
  it("shows plain levels up to 30 and FC levels above", () => {
    expect(formatFurnace(1)).toBe("1");
    expect(formatFurnace(30)).toBe("30");
    expect(formatFurnace(31)).toBe("FC1");
    expect(formatFurnace(35)).toBe("FC5");
    expect(formatFurnace(40)).toBe("FC10");
  });

  it("lists options from highest to lowest", () => {
    const options = furnaceOptions();
    expect(options).toHaveLength(40);
    expect(options[0]).toEqual({ value: 40, label: "FC10" });
    expect(options.at(-1)).toEqual({ value: 1, label: "1" });
  });
});

describe("formatPower", () => {
  it("shortens large numbers", () => {
    expect(formatPower(312_000_000)).toBe("312M");
    expect(formatPower(31_500_000)).toBe("31.5M");
    expect(formatPower(1_250_000_000)).toBe("1.25B");
    expect(formatPower(45_000)).toBe("45K");
    expect(formatPower(900)).toBe("900");
  });

  it("uses the decimal separator of the chosen number format", () => {
    expect(formatPower(31_500_000, "comma")).toBe("31.5M");
    expect(formatPower(31_500_000, "dot")).toBe("31,5M");
    expect(formatPower(1_250_000_000, "space")).toBe("1,25B");
  });

  it("rolls over instead of showing 1000M", () => {
    expect(formatPower(999_960_000)).toBe("1B");
  });
});

describe("parsePower", () => {
  it("reads plain, grouped, and short forms", () => {
    expect(parsePower("312000000")).toBe(312_000_000);
    expect(parsePower("312,000,000")).toBe(312_000_000);
    expect(parsePower("312M")).toBe(312_000_000);
    expect(parsePower("1.5b")).toBe(1_500_000_000);
    expect(parsePower(" 45 k ")).toBe(45_000);
  });

  it("returns null for anything else", () => {
    expect(parsePower("")).toBeNull();
    expect(parsePower("lots")).toBeNull();
    expect(parsePower("-5")).toBeNull();
    expect(parsePower("12X")).toBeNull();
  });
});

describe("furnaceFromGameLevel", () => {
  it("keeps plain levels", () => {
    expect(furnaceFromGameLevel(1)).toBe(1);
    expect(furnaceFromGameLevel(30)).toBe(30);
  });

  it("maps game levels to whole FC levels", () => {
    expect(furnaceFromGameLevel(31)).toBe(30);
    expect(furnaceFromGameLevel(34)).toBe(30);
    expect(furnaceFromGameLevel(35)).toBe(31);
    expect(furnaceFromGameLevel(49)).toBe(33);
    expect(furnaceFromGameLevel(56)).toBe(35);
    expect(furnaceFromGameLevel(75)).toBe(39);
    expect(furnaceFromGameLevel(80)).toBe(40);
  });

  it("stops at FC10", () => {
    expect(furnaceFromGameLevel(95)).toBe(40);
  });
});
