import { describe, expect, it } from "vitest";
import { describeExpiry, expiryDate } from "./expiry";

const now = new Date("2026-12-04T12:00:00Z");

describe("describeExpiry", () => {
  it("counts whole days", () => {
    expect(describeExpiry(expiryDate(7, now), now)).toEqual({ unit: "days", amount: 7 });
    expect(describeExpiry(expiryDate(1, now), now)).toEqual({ unit: "days", amount: 1 });
  });

  it("falls back to hours inside the last day", () => {
    expect(describeExpiry(new Date(now.getTime() + 5 * 3_600_000), now)).toEqual({
      unit: "hours",
      amount: 5,
    });
    expect(describeExpiry(new Date(now.getTime() + 60_000), now)).toEqual({
      unit: "hours",
      amount: 1,
    });
  });

  it("says expired at or after the deadline", () => {
    expect(describeExpiry(now, now)).toBe("expired");
    expect(describeExpiry(new Date(now.getTime() - 1), now)).toBe("expired");
  });
});
