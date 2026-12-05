import { describe, expect, it } from "vitest";
import {
  createAdminSchema,
  createAllianceSchema,
  createDatabaseSchema,
  createEmailSchema,
  firstFieldErrors,
} from "./schemas";
import { englishValidation } from "@/i18n/testing";

const adminSchema = createAdminSchema(englishValidation);
const allianceSchema = createAllianceSchema(englishValidation);
const databaseSchema = createDatabaseSchema(englishValidation);
const emailSchema = createEmailSchema(englishValidation);

const validAdmin = {
  username: "Leader_One",
  displayName: "Leader One",
  email: "Leader@Example.com",
  password: "a-long-password",
  confirmPassword: "a-long-password",
  rank: "R4",
};

describe("databaseSchema", () => {
  it("normalizes the public address to its origin", () => {
    const result = databaseSchema.parse({ publicUrl: " https://alliance.example.com/ " });
    expect(result.publicUrl).toBe("https://alliance.example.com");
  });

  it("rejects a non-http address", () => {
    expect(databaseSchema.safeParse({ publicUrl: "ftp://example.com" }).success).toBe(false);
    expect(databaseSchema.safeParse({ publicUrl: "your-domain" }).success).toBe(false);
  });
});

describe("adminSchema", () => {
  it("lowercases the username and email", () => {
    const result = adminSchema.parse(validAdmin);
    expect(result.username).toBe("leader_one");
    expect(result.email).toBe("leader@example.com");
  });

  it("rejects a short password", () => {
    const result = adminSchema.safeParse({
      ...validAdmin,
      password: "short",
      confirmPassword: "short",
    });
    expect(result.success).toBe(false);
  });

  it("reports a password mismatch on the confirmation field", () => {
    const result = adminSchema.safeParse({ ...validAdmin, confirmPassword: "different-password" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(firstFieldErrors(result.error).confirmPassword).toBe("Passwords do not match");
    }
  });

  it("allows a blank password so the caller can keep the existing one", () => {
    expect(
      adminSchema.safeParse({ ...validAdmin, password: "", confirmPassword: "" }).success,
    ).toBe(true);
  });

  it("rejects a rank other than R5 or R4", () => {
    expect(adminSchema.safeParse({ ...validAdmin, rank: "R3" }).success).toBe(false);
  });
});

describe("allianceSchema", () => {
  it("coerces the server number", () => {
    const result = allianceSchema.parse({ name: "Frost", tag: "FRS", serverNumber: "1234" });
    expect(result.serverNumber).toBe(1234);
  });

  it("rejects an empty server number", () => {
    expect(allianceSchema.safeParse({ name: "Frost", tag: "FRS", serverNumber: "" }).success).toBe(
      false,
    );
  });
});

describe("emailSchema", () => {
  const valid = {
    host: "smtp.example.com",
    port: "587",
    username: "",
    password: "",
    fromName: "Alliance Leader",
    fromAddress: "leader@example.com",
  };

  it("turns a blank username into undefined", () => {
    const result = emailSchema.parse(valid);
    expect(result.port).toBe(587);
    expect(result.username).toBeUndefined();
  });

  it("rejects an out-of-range port", () => {
    expect(emailSchema.safeParse({ ...valid, port: "70000" }).success).toBe(false);
  });
});
