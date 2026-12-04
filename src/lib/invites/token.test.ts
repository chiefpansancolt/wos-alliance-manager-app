import { describe, expect, it } from "vitest";
import { inviteUrl } from "./token";

describe("inviteUrl", () => {
  it("builds the sign-up link from the public address", () => {
    expect(inviteUrl("https://alliance.example.com", "abc")).toBe(
      "https://alliance.example.com/invite/abc",
    );
  });
});
