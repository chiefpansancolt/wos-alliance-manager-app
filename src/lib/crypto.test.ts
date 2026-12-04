import { beforeAll, describe, expect, it } from "vitest";
import { decrypt, encrypt } from "./crypto";

beforeAll(() => {
  process.env.APP_ENCRYPTION_KEY = "test-encryption-key";
});

describe("crypto", () => {
  it("round-trips a value", () => {
    expect(decrypt(encrypt("smtp-secret"))).toBe("smtp-secret");
  });

  it("produces a different payload each time", () => {
    expect(encrypt("same")).not.toBe(encrypt("same"));
  });

  it("rejects a tampered payload", () => {
    const [iv, tag, data] = encrypt("value").split(":");
    const tampered = [iv, tag, Buffer.from("x").toString("base64") + data].join(":");
    expect(() => decrypt(tampered)).toThrow();
  });

  it("rejects a malformed payload", () => {
    expect(() => decrypt("not-a-payload")).toThrow("Malformed encrypted payload");
  });
});
