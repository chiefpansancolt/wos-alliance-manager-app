import { describe, expect, it } from "vitest";
import {
  createPasswordChangeSchema,
  preferencesSchema,
  createProfileSchema,
  createResetPasswordSchema,
  createTwoFactorCodeSchema,
} from "./schemas";
import { englishValidation } from "@/i18n/testing";

const passwordChangeSchema = createPasswordChangeSchema(englishValidation);
const profileSchema = createProfileSchema(englishValidation);
const resetPasswordSchema = createResetPasswordSchema(englishValidation);
const twoFactorCodeSchema = createTwoFactorCodeSchema(englishValidation);

describe("profileSchema", () => {
  it("lowercases the username and email", () => {
    const result = profileSchema.parse({
      username: "Leader_One",
      displayName: " Leader ",
      email: "Leader@Example.com",
    });
    expect(result).toEqual({
      username: "leader_one",
      displayName: "Leader",
      email: "leader@example.com",
    });
  });

  it("rejects a username with spaces or that is too short", () => {
    expect(
      profileSchema.safeParse({ username: "a b", displayName: "x", email: "a@b.co" }).success,
    ).toBe(false);
    expect(
      profileSchema.safeParse({ username: "ab", displayName: "x", email: "a@b.co" }).success,
    ).toBe(false);
  });
});

describe("passwordChangeSchema", () => {
  const valid = {
    currentPassword: "old",
    newPassword: "a-long-new-password",
    confirmPassword: "a-long-new-password",
  };

  it("accepts a matching long password", () => {
    expect(passwordChangeSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects short or mismatched passwords", () => {
    expect(
      passwordChangeSchema.safeParse({ ...valid, newPassword: "short", confirmPassword: "short" })
        .success,
    ).toBe(false);
    expect(
      passwordChangeSchema.safeParse({ ...valid, confirmPassword: "different-password-1" }).success,
    ).toBe(false);
  });
});

describe("preferencesSchema", () => {
  it("accepts the offered options only", () => {
    const valid = { language: "en", theme: "dark", dateFormat: "eu", numberFormat: "space" };
    expect(preferencesSchema.safeParse(valid).success).toBe(true);
    expect(preferencesSchema.safeParse({ ...valid, theme: "neon" }).success).toBe(false);
    expect(preferencesSchema.safeParse({ ...valid, language: "fr" }).success).toBe(true);
    expect(preferencesSchema.safeParse({ ...valid, language: "xx" }).success).toBe(false);
  });
});

describe("twoFactorCodeSchema", () => {
  it("reads six digits, ignoring spaces", () => {
    expect(twoFactorCodeSchema.parse("123 456")).toBe("123456");
  });

  it("rejects anything else", () => {
    expect(twoFactorCodeSchema.safeParse("12345").success).toBe(false);
    expect(twoFactorCodeSchema.safeParse("abcdef").success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("needs a long password that matches its confirmation", () => {
    const valid = { newPassword: "a-long-new-password", confirmPassword: "a-long-new-password" };
    expect(resetPasswordSchema.safeParse(valid).success).toBe(true);
    expect(
      resetPasswordSchema.safeParse({ ...valid, newPassword: "short", confirmPassword: "short" })
        .success,
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ ...valid, confirmPassword: "different-password-1" }).success,
    ).toBe(false);
  });
});
