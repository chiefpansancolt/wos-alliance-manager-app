import { describe, expect, it } from "vitest";
import { formatTimeOfDay, isValidMinutes, parseTimeOfDay } from "./time";

describe("parseTimeOfDay", () => {
  it("reads 24-hour times", () => {
    expect(parseTimeOfDay("20:00")).toBe(1200);
    expect(parseTimeOfDay("8:30")).toBe(510);
    expect(parseTimeOfDay("00:00")).toBe(0);
    expect(parseTimeOfDay(" 23:59 ")).toBe(1439);
  });

  it("rejects anything else", () => {
    for (const bad of ["24:00", "12:60", "8pm", "2000", "", "20:0", "-1:00"]) {
      expect(parseTimeOfDay(bad)).toBeNull();
    }
  });
});

describe("formatTimeOfDay", () => {
  it("pads hours and minutes", () => {
    expect(formatTimeOfDay(0)).toBe("00:00");
    expect(formatTimeOfDay(510)).toBe("08:30");
    expect(formatTimeOfDay(1439)).toBe("23:59");
  });

  it("round-trips with parseTimeOfDay", () => {
    expect(formatTimeOfDay(parseTimeOfDay("07:05")!)).toBe("07:05");
  });
});

describe("isValidMinutes", () => {
  it("accepts a day's worth of minutes only", () => {
    expect(isValidMinutes(0)).toBe(true);
    expect(isValidMinutes(1439)).toBe(true);
    expect(isValidMinutes(1440)).toBe(false);
    expect(isValidMinutes(-1)).toBe(false);
  });
});
