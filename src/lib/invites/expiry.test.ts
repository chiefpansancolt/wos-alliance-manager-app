import { describe, expect, it } from "vitest";
import { describeExpiry, expiryDate } from "./expiry";

const now = new Date("2026-12-04T12:00:00Z");

describe("describeExpiry", () => {
  it("counts whole days", () => {
    expect(describeExpiry(expiryDate(7, now), now)).toBe("in 7 days");
    expect(describeExpiry(expiryDate(1, now), now)).toBe("in 1 day");
  });

  it("falls back to hours inside the last day", () => {
    expect(describeExpiry(new Date(now.getTime() + 5 * 3_600_000), now)).toBe("in 5 hours");
    expect(describeExpiry(new Date(now.getTime() + 60_000), now)).toBe("in 1 hour");
  });

  it("says expired at or after the deadline", () => {
    expect(describeExpiry(now, now)).toBe("expired");
    expect(describeExpiry(new Date(now.getTime() - 1), now)).toBe("expired");
  });
});
