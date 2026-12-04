import { describe, expect, it } from "vitest";
import { responsibilitySchema } from "./schemas";

describe("responsibilitySchema", () => {
  it("trims the name and allows an empty description", () => {
    const result = responsibilitySchema.parse({ name: "  Recruitment ", description: "" });
    expect(result).toEqual({ name: "Recruitment", description: "" });
  });

  it("requires a name", () => {
    expect(responsibilitySchema.safeParse({ name: "  ", description: "x" }).success).toBe(false);
  });

  it("limits the description length", () => {
    expect(
      responsibilitySchema.safeParse({ name: "A", description: "x".repeat(501) }).success,
    ).toBe(false);
  });
});
