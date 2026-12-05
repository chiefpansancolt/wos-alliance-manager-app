import { describe, expect, it } from "vitest";
import { createAcceptInviteSchema, createInviteSchema } from "./schemas";
import { englishValidation } from "@/i18n/testing";

const acceptInviteSchema = createAcceptInviteSchema(englishValidation);
const inviteSchema = createInviteSchema(englishValidation);

const validInvite = {
  email: " Officer@Example.com ",
  displayName: "Officer Two",
  rank: "R4",
  isSiteAdmin: false,
  manages: ["farm"],
  expiryDays: "7",
};

describe("inviteSchema", () => {
  it("normalizes the email and reads the expiry", () => {
    const result = inviteSchema.parse(validInvite);
    expect(result.email).toBe("officer@example.com");
    expect(result.expiryDays).toBe(7);
  });

  it("allows a link-only invite without an email", () => {
    expect(inviteSchema.parse({ ...validInvite, email: "  " }).email).toBeNull();
  });

  it("rejects an email that is not valid", () => {
    expect(inviteSchema.safeParse({ ...validInvite, email: "not-an-email" }).success).toBe(false);
  });

  it("requires at least one alliance", () => {
    expect(inviteSchema.safeParse({ ...validInvite, manages: [] }).success).toBe(false);
  });

  it("rejects ranks other than R5 and R4", () => {
    expect(inviteSchema.safeParse({ ...validInvite, rank: "R3" }).success).toBe(false);
  });

  it("only allows the offered expiry lengths", () => {
    expect(inviteSchema.safeParse({ ...validInvite, expiryDays: "10" }).success).toBe(false);
    expect(inviteSchema.safeParse({ ...validInvite, expiryDays: "30" }).success).toBe(true);
  });
});

describe("acceptInviteSchema", () => {
  const valid = {
    displayName: "Officer",
    password: "a-long-password",
    confirmPassword: "a-long-password",
  };

  it("accepts a matching long password", () => {
    expect(acceptInviteSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects short or mismatched passwords", () => {
    expect(
      acceptInviteSchema.safeParse({ ...valid, password: "short", confirmPassword: "short" })
        .success,
    ).toBe(false);
    expect(
      acceptInviteSchema.safeParse({ ...valid, confirmPassword: "other-password-1" }).success,
    ).toBe(false);
  });
});
