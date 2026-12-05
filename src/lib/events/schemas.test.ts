import { describe, expect, it } from "vitest";
import { englishValidation } from "@/i18n/testing";
import { parseSlotRows as parseSlotRowsWith } from "./schemas";

type Rows = Parameters<typeof parseSlotRowsWith>[0];
const parseSlotRows = (rows: Rows) => parseSlotRowsWith(rows, englishValidation);

const row = (time: string, votes = "", id = "") => ({ id, time, votes });

describe("parseSlotRows", () => {
  it("parses times and optional votes, skipping blank rows", () => {
    const result = parseSlotRows([row("20:00", "18"), row(""), row("14:00"), row("", "")]);
    expect(result.slots).toEqual([
      { id: undefined, minutes: 1200, votes: 18 },
      { id: undefined, minutes: 840, votes: null },
    ]);
  });

  it("keeps the slot id of existing rows", () => {
    const result = parseSlotRows([row("20:00", "", "abc")]);
    expect(result.slots?.[0].id).toBe("abc");
  });

  it("requires at least one slot", () => {
    expect(parseSlotRows([row(""), row("")]).error).toBe("Add at least one time slot.");
  });

  it("names the row with an invalid time", () => {
    expect(parseSlotRows([row("20:00"), row("8pm")]).error).toMatch(/^Time slot 2: use a 24-hour/);
  });

  it("rejects the same time twice", () => {
    expect(parseSlotRows([row("20:00"), row("20:00")]).error).toMatch(/already listed/);
    expect(parseSlotRows([row("8:00"), row("08:00")]).error).toMatch(/already listed/);
  });

  it("rejects negative or fractional votes", () => {
    expect(parseSlotRows([row("20:00", "-3")]).error).toMatch(/whole number/);
    expect(parseSlotRows([row("20:00", "1.5")]).error).toMatch(/whole number/);
  });
});
