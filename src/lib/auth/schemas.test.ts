import { describe, expect, it } from "vitest";
import { loginSchema } from "./schemas";

describe("loginSchema", () => {
  it("lowercases and trims the identifier so username and email match any casing", () => {
    expect(
      loginSchema.parse({ identifier: "  Admin@Example.com ", password: "x" }).identifier,
    ).toBe("admin@example.com");
  });

  it("rejects an empty identifier or password", () => {
    expect(loginSchema.safeParse({ identifier: "", password: "x" }).success).toBe(false);
    expect(loginSchema.safeParse({ identifier: "admin", password: "" }).success).toBe(false);
  });
});
