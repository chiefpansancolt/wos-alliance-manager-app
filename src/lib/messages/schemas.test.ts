import { describe, expect, it } from "vitest";
import { englishValidation } from "@/i18n/testing";
import { STOCK_MESSAGE_MAX_LENGTH, characterCount, clipToCharacters } from "./limits";
import { createStockMessageSchema } from "./schemas";

const schema = createStockMessageSchema(englishValidation);

describe("stock message schema", () => {
  it("trims the title and message", () => {
    const result = schema.parse({ title: "  Recruiting ", body: "  Join us!  " });
    expect(result).toEqual({ title: "Recruiting", body: "Join us!" });
  });

  it("needs both a title and a message", () => {
    expect(schema.safeParse({ title: " ", body: "x" }).success).toBe(false);
    expect(schema.safeParse({ title: "x", body: "  " }).success).toBe(false);
  });

  it("accepts a message at the limit and rejects one over it", () => {
    const atLimit = "a".repeat(STOCK_MESSAGE_MAX_LENGTH);
    expect(schema.safeParse({ title: "x", body: atLimit }).success).toBe(true);
    expect(schema.safeParse({ title: "x", body: `${atLimit}a` }).success).toBe(false);
  });

  it("counts an emoji as one character", () => {
    const body = "😀".repeat(STOCK_MESSAGE_MAX_LENGTH);
    expect(body.length).toBe(STOCK_MESSAGE_MAX_LENGTH * 2);
    expect(schema.safeParse({ title: "x", body }).success).toBe(true);
  });

  it("counts a submitted line break once", () => {
    const body = `${"a".repeat(249)}\r\n${"b".repeat(250)}`;
    const result = schema.parse({ title: "x", body });
    expect(result.body).toBe(`${"a".repeat(249)}\n${"b".repeat(250)}`);
    expect(characterCount(result.body)).toBe(STOCK_MESSAGE_MAX_LENGTH);
  });

  it("limits the title to 60 characters", () => {
    expect(schema.safeParse({ title: "t".repeat(60), body: "x" }).success).toBe(true);
    expect(schema.safeParse({ title: "t".repeat(61), body: "x" }).success).toBe(false);
  });
});

describe("clipToCharacters", () => {
  it("leaves short text alone and cuts long text at a character boundary", () => {
    expect(clipToCharacters("hello", 10)).toBe("hello");
    expect(clipToCharacters("😀😀😀", 2)).toBe("😀😀");
    expect(characterCount(clipToCharacters("a".repeat(600), 500))).toBe(500);
  });
});
