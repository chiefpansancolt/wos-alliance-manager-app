import { describe, expect, it } from "vitest";
import { formatUtcTimestamp } from "./formatDate";

const date = new Date("2026-12-04T09:05:00Z");

describe("formatUtcTimestamp", () => {
  it("defaults to year-month-day", () => {
    expect(formatUtcTimestamp(date)).toBe("2026-12-04 09:05 UTC");
  });

  it("orders the date for each format and always uses 24-hour UTC", () => {
    expect(formatUtcTimestamp(date, "us")).toBe("12/04/2026 09:05 UTC");
    expect(formatUtcTimestamp(date, "eu")).toBe("04/12/2026 09:05 UTC");
    expect(formatUtcTimestamp(new Date("2026-01-02T23:59:00Z"), "iso")).toBe(
      "2026-01-02 23:59 UTC",
    );
  });
});
