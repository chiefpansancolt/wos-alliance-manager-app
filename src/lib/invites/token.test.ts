import { describe, expect, it } from "vitest";
import { generateInviteToken, hashInviteToken, inviteUrl } from "./token";

describe("invite tokens", () => {
  it("generates a long url-safe token whose hash can be recomputed", () => {
    const { token, hash } = generateInviteToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(hashInviteToken(token)).toBe(hash);
  });

  it("never repeats", () => {
    expect(generateInviteToken().token).not.toBe(generateInviteToken().token);
  });

  it("builds the sign-up link from the public address", () => {
    expect(inviteUrl("https://alliance.example.com", "abc")).toBe(
      "https://alliance.example.com/invite/abc",
    );
  });
});
