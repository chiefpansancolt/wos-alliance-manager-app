import { describe, expect, it } from "vitest";
import { generateToken, hashToken } from "./token";

describe("link tokens", () => {
  it("generates a long url-safe token whose hash can be recomputed", () => {
    const { token, hash } = generateToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(hashToken(token)).toBe(hash);
  });

  it("never repeats", () => {
    expect(generateToken().token).not.toBe(generateToken().token);
  });
});
