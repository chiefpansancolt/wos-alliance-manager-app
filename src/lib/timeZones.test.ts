import { describe, expect, it } from "vitest";
import { DEFAULT_TIME_ZONE, TIME_ZONES, timeZoneLabel } from "./timeZones";

const winter = new Date("2026-01-15T12:00:00Z");
const summer = new Date("2026-07-15T12:00:00Z");

describe("TIME_ZONES", () => {
  it("lists only zones the runtime knows, once each", () => {
    expect(new Set(TIME_ZONES).size).toBe(TIME_ZONES.length);
    for (const zone of TIME_ZONES) {
      expect(() => new Intl.DateTimeFormat("en", { timeZone: zone })).not.toThrow();
    }
  });

  it("includes the default", () => {
    expect(TIME_ZONES).toContain(DEFAULT_TIME_ZONE);
  });
});

describe("timeZoneLabel", () => {
  it("shows the offset, the zone name and the city", () => {
    expect(timeZoneLabel("America/New_York", "en", winter)).toBe(
      "(UTC-05:00) Eastern Time (New York)",
    );
  });

  it("follows daylight saving", () => {
    expect(timeZoneLabel("America/New_York", "en", summer)).toContain("(UTC-04:00)");
    expect(timeZoneLabel("America/Phoenix", "en", summer)).toContain("(UTC-07:00)");
  });

  it("handles half hour offsets", () => {
    expect(timeZoneLabel("Asia/Kolkata", "en", winter)).toContain("(UTC+05:30)");
  });

  it("labels UTC without a city", () => {
    expect(timeZoneLabel("Etc/UTC", "en", winter)).toMatch(/^\(UTC\) /);
  });

  it("names the zone in the viewer's language", () => {
    expect(timeZoneLabel("Europe/Paris", "fr", winter)).toContain("heure d’Europe centrale");
  });
});
