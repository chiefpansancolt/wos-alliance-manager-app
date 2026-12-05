import { describe, expect, it } from "vitest";
import { createResponsibilitySchema } from "./schemas";
import { englishValidation } from "@/i18n/testing";

const responsibilitySchema = createResponsibilitySchema(englishValidation);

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
