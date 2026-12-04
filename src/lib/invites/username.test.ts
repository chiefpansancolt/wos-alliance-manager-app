import { describe, expect, it } from "vitest";
import { usernameFromEmail } from "./username";

describe("usernameFromEmail", () => {
  it("uses the lowercased local part", () => {
    expect(usernameFromEmail("Officer.Two@Example.com", new Set())).toBe("officer.two");
  });

  it("drops characters a username cannot hold", () => {
    expect(usernameFromEmail("o+ff!cer@example.com", new Set())).toBe("offcer");
  });

  it("pads names that are too short", () => {
    expect(usernameFromEmail("a@example.com", new Set())).toBe("auser");
    expect(usernameFromEmail("+++@example.com", new Set())).toBe("user");
  });

  it("adds a number when taken", () => {
    expect(usernameFromEmail("sam@example.com", new Set(["sam"]))).toBe("sam2");
    expect(usernameFromEmail("sam@example.com", new Set(["sam", "sam2"]))).toBe("sam3");
  });

  it("keeps room for the number within the length limit", () => {
    const long = "x".repeat(60) + "@example.com";
    const taken = new Set([usernameFromEmail(long, new Set())]);
    expect(usernameFromEmail(long, taken).length).toBeLessThanOrEqual(32);
  });
});
