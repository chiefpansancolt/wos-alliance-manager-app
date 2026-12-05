import { describe, expect, it } from "vitest";
import {
  generateRecoveryCodes,
  hashRecoveryCode,
  looksLikeRecoveryCode,
  normalizeRecoveryCode,
} from "./recoveryCodes";

describe("recovery codes", () => {
  it("generates ten distinct codes in a grouped format", () => {
    const { codes, hashes } = generateRecoveryCodes();
    expect(codes).toHaveLength(10);
    expect(new Set(codes).size).toBe(10);
    for (const code of codes) expect(code).toMatch(/^[0-9a-f]{5}(-[0-9a-f]{5}){3}$/);
    expect(hashes).toEqual(codes.map(hashRecoveryCode));
  });

  it("matches however the person types the code", () => {
    expect(normalizeRecoveryCode(" ABC123-def456 ")).toBe("abc123def456");
    expect(hashRecoveryCode("ABC123-DEF456")).toBe(hashRecoveryCode("abc123def456"));
  });

  it("tells a recovery code from an authenticator code", () => {
    expect(looksLikeRecoveryCode("abc12-3def4-56789-abcde")).toBe(true);
    expect(looksLikeRecoveryCode("abc123-def456")).toBe(true);
    expect(looksLikeRecoveryCode("123456")).toBe(false);
    expect(looksLikeRecoveryCode("not a code")).toBe(false);
  });
});
