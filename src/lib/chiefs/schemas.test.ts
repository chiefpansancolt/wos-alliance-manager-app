import { describe, expect, it } from "vitest";
import { createChiefSchema, createNoteTextSchema } from "./schemas";
import { firstFieldErrors } from "@/lib/setup/schemas";
import { englishValidation } from "@/i18n/testing";

const chiefSchema = createChiefSchema(englishValidation);
const noteTextSchema = createNoteTextSchema(englishValidation);

const valid = {
  name: " Chief_A ",
  gameId: "10000001",
  rLevel: "R5",
  furnaceLevel: "35",
  power: "312M",
  region: "America/New_York",
  alliance: "main",
  accountType: "main",
  mainChiefId: "",
  status: "active",
};

describe("chiefSchema", () => {
  it("parses a main account and normalizes values", () => {
    const result = chiefSchema.parse(valid);
    expect(result.name).toBe("Chief_A");
    expect(result.furnaceLevel).toBe(35);
    expect(result.power).toBe(312_000_000);
    expect(result.mainChiefId).toBeUndefined();
  });

  it("only accepts a listed time zone as the region", () => {
    expect(chiefSchema.safeParse({ ...valid, region: "Asia/Tokyo" }).success).toBe(true);
    expect(chiefSchema.safeParse({ ...valid, region: "na_east" }).success).toBe(false);
    expect(chiefSchema.safeParse({ ...valid, region: "Mars/Olympus_Mons" }).success).toBe(false);
  });

  it("accepts a main account when the linked-main field is not submitted at all", () => {
    const withoutMain: Record<string, string> = { ...valid };
    delete withoutMain.mainChiefId;
    expect(chiefSchema.safeParse(withoutMain).success).toBe(true);
  });

  it("requires a linked main for a farm account", () => {
    const result = chiefSchema.safeParse({ ...valid, accountType: "farm" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(firstFieldErrors(result.error).mainChiefId).toMatch(/main chief/);
    }
  });

  it("accepts a farm account with a linked main", () => {
    const result = chiefSchema.safeParse({
      ...valid,
      accountType: "farm",
      mainChiefId: "3f0c3b3e-8f5e-4f58-9a52-0a0f3e1f6c11",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a non-numeric chief ID and an unreadable power", () => {
    const result = chiefSchema.safeParse({ ...valid, gameId: "abc", power: "lots" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = firstFieldErrors(result.error);
      expect(errors.gameId).toBeDefined();
      expect(errors.power).toBeDefined();
    }
  });

  it("rejects an out-of-range furnace level", () => {
    expect(chiefSchema.safeParse({ ...valid, furnaceLevel: "41" }).success).toBe(false);
    expect(chiefSchema.safeParse({ ...valid, furnaceLevel: "0" }).success).toBe(false);
  });
});

describe("noteTextSchema", () => {
  it("trims and rejects empty notes", () => {
    expect(noteTextSchema.parse("  hello ")).toBe("hello");
    expect(noteTextSchema.safeParse("   ").success).toBe(false);
  });
});
